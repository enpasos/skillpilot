// SPDX-License-Identifier: Apache-2.0
import { createHash } from 'node:crypto'
import { removeCourseGoals, type CourseGoalPin } from './lib/courseGoalAdditions'

interface Node {
  kind: string
  id?: string
  goalId?: string
  children?: Node[]
}
interface Operation {
  parentId: string | null
  index: number
  deleteCount: number
  insertNodeKeys: string[]
}
interface ViewRepair {
  fileName: string
  viewId: string
  generatedSha256: string
  resultSha256: string
  operations: Operation[]
}
export interface MathDurationStagePlacementPolicy {
  schemaVersion: number
  canonicalSha256WithoutLearningUnitLayer: string
  nodes: Record<string, Node>
  views: ViewRepair[]
  /** Authored inputs before the generic source-stage presentation transform.
   * Kept separately from generated outputs so replay never reads its own output. */
  baseViews?: Record<string, unknown>
}

export const mathDurationViewSha256 = (value: unknown): string => createHash('sha256')
  .update(`${JSON.stringify(value, null, 2)}\n`).digest('hex')

/** Later editions of closing tasks, oldest layer first. Each names where the task is offered and where the former is kept. */
interface AssessmentEditionLayer {
  active: string
  archive: string
  editions: { former: string; current: string; currentSha256: string; formerExtendedData: Record<string, unknown> }[]
  previousCatalogSha256WithoutLearningUnits: string
}

/**
 * Closing tasks a block of the course received after the calendar was recorded, in catalog order. A task that closes a
 * folder can also use answers of the folder's other blocks: `alsoRequires` names the goals it needs and does not examine.
 */
interface CourseTaskLayer {
  tasks: { goalId: string; parentId: string; currentSha256: string; alsoRequires?: string[] }[]
  previousCatalogSha256WithoutLearningUnits: string
}

/** Ordinary goals the course received after the calendar was recorded, each beside its siblings in the catalog. */
interface CourseGoalLayer {
  goals: CourseGoalPin[]
  previousCatalogSha256WithoutLearningUnits: string
}

/**
 * What a goal had before a reviewed edit: texts, prerequisites, tags and the data of its picture. An exam keeps its steps
 * and points. Only its wording may be corrected here, any other change makes a new edition with an ID of its own.
 */
interface GoalEditionLayer {
  goals: Record<string, {
    currentSha256: string
    previous: Partial<Record<typeof editedTexts[number], string>> & Partial<Record<typeof editedLists[number], string[]>>
      & { picture?: Partial<Record<typeof editedPictureFields[number], string | null>>; exam?: Partial<Record<typeof editedExamFields[number], unknown>> }
  }>
  previousCatalogSha256WithoutLearningUnits: string
}
const editedTexts = ['title', 'titleEn', 'description', 'descriptionEn'] as const
const editedLists = ['requires', 'tags'] as const
const editedExamFields = ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring'] as const
// Most pictures got their English texts after the calendar. `null` says that the picture had none.
const englishPictureTexts = ['titleEn', 'descriptionEn', 'altTextEn'] as const
const editedPictureFields = ['title', 'url', 'provider', 'description', 'altText', 'license', 'reviewStatus', ...englishPictureTexts] as const

export interface MathCoursePrerequisiteDelta {
  courseTasks?: CourseTaskLayer
  goalEditions?: GoalEditionLayer
  courseGoals?: CourseGoalLayer
  assessmentEditions?: AssessmentEditionLayer[]
  currentCatalogSha256WithoutLearningUnits: string
  q3Assessments?: {
    previousCatalogSha256WithoutLearningUnits: string
    currentSha256ByGoalId: Record<string, string>
  }
  pathB: {
    previousCatalogSha256WithoutLearningUnits: string
    assessments: { goalId: string; releasedSha256: string }[]
    distributionAssessment: { goalId: string; currentSha256: string; previousRequires: string[] }
    applicationPreparations?: {
      previousCatalogSha256WithoutLearningUnits: string
      currentSha256ByGoalId: Record<string, string>
    }
    visualizations?: {
      previousCatalogSha256WithoutLearningUnits: string
      links: Record<string, {
        currentSha256: string
        previous: { provider: string; description: string; altText: string; license: string }
      }>
    }
    skills: Record<string, {
      currentSha256: string
      previous: { description?: string; descriptionEn?: string; requires?: string[] }
    }>
    decks: Record<string, string>
  }
  harmonicAssessmentSha256: string
  beforeHarmonicAssessmentSha256WithoutLearningUnits: string
  beforeOutlookSha256WithoutLearningUnits: string
  previousOrientationByPathId: Record<string, Record<string, string | string[]>>
  previousCatalogSha256WithoutLearningUnits: string
  previousRequiresByGoalId: Record<string, string[]>
  previousDescriptionsByGoalId: Record<string, { description: string; descriptionEn: string }>
  addedAssessmentRequiresByGoalId: Record<string, string[]>
  bavarianPrism: { goalId: string; clusterId: string }
  linearAlgebraDeck: { goalId: string; previousRequires: string[] }
  stochasticsDeck: { goalId: string; previousRequires: string[] }
}

interface MathCatalog {
  goals?: {
    id?: string; type?: string; nodeKind?: string; examData?: unknown; requires?: string[]; contains?: string[]
    title?: string; titleEn?: string; description?: string; descriptionEn?: string; semanticKind?: string; extendedData?: unknown; resourceLinks?: unknown
    applicability?: { jurisdiction?: string[] }; tags?: string[]
  }[]
}

const identifiers = (values: unknown): values is string[] => Array.isArray(values)
  && values.every(value => typeof value === 'string' && value.trim()) && values.length === new Set(values).size

let renewing = false

/** True where a value no longer matches its pin. While the pins are renewed, the new digest is written instead. */
function differs(value: unknown, pins: object, key: string): boolean {
  const digest = mathDurationViewSha256(value)
  if (renewing) Object.assign(pins, { [key]: digest })
  return (pins as Record<string, unknown>)[key] !== digest
}

/**
 * New pins for a catalog whose reviewed edits stay within texts and tasks of the replayed goals. Every structural check
 * still applies, and the catalog before the course must come out unchanged. An edit that reaches further back is refused.
 */
export function renewMathCoursePins<T extends MathCatalog>(live: T, delta: MathCoursePrerequisiteDelta) {
  const pins = structuredClone(delta)
  renewing = true
  try { replayMathCoursePrerequisites(live, pins) } finally { renewing = false }
  if (pins.previousCatalogSha256WithoutLearningUnits !== delta.previousCatalogSha256WithoutLearningUnits) {
    throw new Error('The edit changes a text the Mathematics calendar replays from before the course')
  }
  replayMathCoursePrerequisites(live, pins)
  return pins
}

/** Recover the two Q3 slots on the calendar copy. Each original keeps its own exam data. */
function restoreQ3Assessments(catalog: MathCatalog, change: MathCoursePrerequisiteDelta['q3Assessments']) {
  const editions = [
    ['99e45593-8509-5f51-832e-39ed2a9c10d9', '76f38b00-03a8-5afd-8bc8-f737abbb30cb'],
    ['c83dc2d1-f44f-5fae-86ce-280c68c3c55e', 'a03dc5af-44b4-53a6-9d82-fa5103d69374'],
  ] as const
  const pins = change?.currentSha256ByGoalId
  const rows = catalog.goals ?? []
  const goals = new Map(rows.map(goal => [goal.id, goal] as const))
  const active = goals.get('f24096c6-6ca0-5c15-a2f5-7bdaec789a8d')?.contains
  const archive = goals.get('72c22362-17b9-5b6a-804e-286819e380ef')?.contains
  if (!change || Object.keys(change).length !== 2 || !pins || Object.keys(pins).length !== editions.length
    || !identifiers(active) || !identifiers(archive)
    || editions.some(([former, current], i) => archive.at(i - editions.length) !== former
      || rows.at(i - editions.length)?.id !== current)) {
    throw new Error('Invalid Mathematics Q3 assessment editions')
  }
  for (const [former, current] of editions) {
    const old = goals.get(former)
    const task = goals.get(current)
    const history = old?.extendedData as { applicabilityProjection?: string; applicabilityMappingInheritance?: string } | undefined
    const original = old?.examData as { coveredGoalIds?: string[] } | undefined
    const exam = task?.examData as { reviewStatus?: string; coveredGoalIds?: string[] } | undefined
    if (!active.includes(current) || active.includes(former) || !old || 'applicability' in old
      || history?.applicabilityProjection !== 'excluded' || history.applicabilityMappingInheritance !== 'boundary'
      || Object.keys(history).length !== 2 || !task?.applicability || differs(task, pins, current)
      || task.type !== 'atomic' || !Array.isArray(task.contains) || task.contains.length
      || JSON.stringify(task.tags) !== JSON.stringify(old.tags) || JSON.stringify(task.requires) !== JSON.stringify(old.requires)
      || exam?.reviewStatus !== 'released' || !original
      || JSON.stringify(exam.coveredGoalIds) !== JSON.stringify(original.coveredGoalIds)) {
      throw new Error('Invalid Mathematics Q3 assessment: ' + current)
    }
    active[active.indexOf(current)] = former
    // The predecessor digest binds the position of applicability in the original JSON.
    rows[rows.indexOf(old)] = Object.fromEntries(Object.entries(old).map(([field, value]) =>
      field === 'extendedData' ? ['applicability', task.applicability] : [field, value]))
  }
  rows.splice(-editions.length)
  archive.splice(-editions.length)
  if (differs(catalog, change, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics Q3 assessments do not restore the previous catalog')
  }
}

/** Put a former edition back in its place on the calendar copy. The former keeps its own text, exam and evidence. */
function restoreAssessmentEditions(catalog: MathCatalog, layer: AssessmentEditionLayer) {
  const { editions } = layer
  const rows = catalog.goals ?? []
  const goals = new Map(rows.map(goal => [goal.id, goal] as const))
  const active = goals.get(layer.active)?.contains
  const archive = goals.get(layer.archive)?.contains
  if (!editions.length || !identifiers(active) || !identifiers(archive)
    || JSON.stringify(archive.slice(-editions.length)) !== JSON.stringify(editions.map(row => row.former))
    || JSON.stringify(rows.slice(-editions.length).map(goal => goal.id)) !== JSON.stringify(editions.map(row => row.current))) {
    throw new Error('Invalid Mathematics assessment editions')
  }
  for (const edition of editions) {
    const old = goals.get(edition.former)
    const task = goals.get(edition.current)
    const exam = task?.examData as { reviewStatus?: string; coveredGoalIds?: string[] } | undefined
    const original = old?.examData as { coveredGoalIds?: string[] } | undefined
    if (!active.includes(edition.current) || active.includes(edition.former) || !old || 'applicability' in old
      || JSON.stringify(old.extendedData) !== JSON.stringify({ applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary' })
      || !task?.applicability || differs(task, edition, 'currentSha256') || task.type !== 'atomic' || task.nodeKind !== 'exam'
      || !Array.isArray(task.contains) || task.contains.length || JSON.stringify(task.tags) !== JSON.stringify(old.tags)
      || JSON.stringify(task.requires) !== JSON.stringify(old.requires) || exam?.reviewStatus !== 'released' || !original
      || JSON.stringify(exam.coveredGoalIds) !== JSON.stringify(original.coveredGoalIds)) {
      throw new Error('Invalid Mathematics assessment edition: ' + edition.current)
    }
    active[active.indexOf(edition.current)] = edition.former
    // The predecessor digest binds the position of both fields in the original JSON.
    rows[rows.indexOf(old)] = Object.fromEntries(Object.entries(old).flatMap(([field, value]) => field === 'extendedData'
      ? [['applicability', structuredClone(task.applicability)], ['extendedData', structuredClone(edition.formerExtendedData)]]
      : [[field, value]]))
  }
  rows.splice(-editions.length)
  archive.splice(-editions.length)
  if (differs(catalog, layer, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics assessment editions do not restore the previous catalog')
  }
}

/** The openings of the lower and the upper secondary Mathematics course. */
const courseOpenings = ['65365dce-f33f-49d8-9516-42f75883aa86', '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2']

/**
 * A task names only its nearest prerequisites. It examines these and goals they build on, nothing else. A complete paper
 * samples the whole course, so it proves no single goal and requires only the opening of its stage.
 */
function examinesWhatItRequires(requires: unknown, covered: unknown, rows: NonNullable<MathCatalog['goals']>, also: string[] = []) {
  if (!identifiers(requires) || !identifiers(covered) || !identifiers(also)) return false
  if (!covered.length) return !also.length && requires.length === 1 && courseOpenings.includes(requires[0])
  const examined = requires.filter(id => !also.includes(id))
  if (!examined.length || examined.length + also.length !== requires.length || also.some(id => covered.includes(id))
    || !examined.every(id => covered.includes(id))) return false
  const reached = new Set<string>()
  const pending = [...examined]
  while (pending.length) {
    const id = pending.pop()!
    if (reached.has(id)) continue
    reached.add(id)
    pending.push(...rows.find(goal => goal.id === id)?.requires ?? [])
  }
  return covered.every(id => reached.has(id))
}

/** Leave out the closing tasks the calendar never knew. A further task of a block only adds a row here. */
function removeCourseTasks(catalog: MathCatalog, layer: CourseTaskLayer) {
  const rows = catalog.goals ?? []
  const ids = layer.tasks.map(row => row.goalId)
  if (!ids.length || new Set(ids).size !== ids.length
    || JSON.stringify(rows.slice(-ids.length).map(goal => goal.id)) !== JSON.stringify(ids)) {
    throw new Error('Invalid Mathematics course tasks')
  }
  const added = rows.splice(-ids.length)
  for (const [index, row] of [...layer.tasks.entries()].reverse()) {
    const task = added[index]
    const exam = task.examData as { reviewStatus?: string; coveredGoalIds?: string[] } | undefined
    const parent = rows.find(goal => goal.id === row.parentId)
    if (task.type !== 'atomic' || task.nodeKind !== 'exam' || !Array.isArray(task.contains) || task.contains.length
      || exam?.reviewStatus !== 'released' || !examinesWhatItRequires(task.requires, exam.coveredGoalIds, rows, row.alsoRequires)
      || differs(task, row, 'currentSha256') || parent?.type !== 'cluster' || !Array.isArray(parent.contains)
      || parent.contains.at(-1) !== row.goalId) {
      throw new Error('Invalid Mathematics course task: ' + row.goalId)
    }
    parent.contains.pop()
  }
  if (rows.some(goal => [...goal.contains ?? [], ...goal.requires ?? []].some(id => ids.includes(id)))
    || differs(catalog, layer, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics course tasks do not restore the previous catalog')
  }
}

type EditedGoal = NonNullable<MathCatalog['goals']>[number]
const pictureOf = (goal: EditedGoal) => {
  const links = Array.isArray(goal.resourceLinks) ? goal.resourceLinks as Record<string, unknown>[] : []
  const pictures = links.filter(link => link?.type === 'goal-visualization')
  return pictures.length === 1 ? pictures[0] : undefined
}
const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right)
const formerText = (old: unknown, current: unknown) => typeof old === 'string' && !!old.trim() && typeof current === 'string' && old !== current

/** The former wording of a released exam: the same steps with the same points, and only texts that really changed. */
function isFormerWording(goal: EditedGoal | undefined, former: Record<string, unknown>) {
  const exam = goal?.examData as Record<string, unknown> | undefined
  const points = (scoring: unknown) => {
    const { steps, ...rest } = scoring as { steps?: { id: string; points: number }[] }
    return { ...rest, steps: steps?.map(step => [step.id, step.points]) }
  }
  return goal?.nodeKind === 'exam' && !!exam && Object.keys(former).length > 0 && Object.entries(former).every(([key, old]) =>
    editedExamFields.some(field => field === key) && (key === 'scoring'
      ? !!old && !!exam[key] && !same(old, exam[key]) && same(points(old), points(exam[key])) : formerText(old, exam[key])))
}

/** Give every edited goal back the text, prerequisites, picture data and exam wording the calendar knows. */
function restoreGoalEditions(catalog: MathCatalog, layer: GoalEditionLayer) {
  const goals = new Map(catalog.goals?.map(goal => [goal.id, goal] as const))
  const entries = Object.entries(layer.goals)
  if (Object.keys(layer).length !== 2 || !entries.length) throw new Error('Invalid Mathematics goal editions')
  for (const [id, edition] of entries) {
    const goal = goals.get(id)
    const { picture, exam, ...fields } = edition.previous
    const link = goal && pictureOf(goal)
    if (goal?.type !== 'atomic' || Object.keys(edition).length !== 2 || differs(goal, edition, 'currentSha256')
      || !Object.keys(edition.previous).length
      || Object.entries(fields).some(([key, old]) => editedTexts.some(field => field === key)
        ? !formerText(old, goal[key as typeof editedTexts[number]])
        : !editedLists.some(field => field === key) || !identifiers(old) || same(old, goal[key as typeof editedLists[number]]))
      || (exam !== undefined && !isFormerWording(goal, exam))
      || (picture !== undefined && (!link || !Object.keys(picture).length || Object.entries(picture).some(([key, old]) =>
        !editedPictureFields.some(field => field === key) || !(formerText(old, link[key])
          || (old === null && englishPictureTexts.some(field => field === key) && typeof link[key] === 'string')))))) {
      throw new Error('Invalid Mathematics goal edition: ' + id)
    }
    Object.assign(goal, structuredClone(fields))
    if (exam) Object.assign(goal.examData as object, structuredClone(exam))
    for (const [key, old] of link ? Object.entries(picture ?? {}) : []) {
      if (old === null) delete link[key]
      else link[key] = old
    }
  }
  if (differs(catalog, layer, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics goal editions do not restore the previous catalog')
  }
}

/**
 * Record what the edited goals had before. An entry keeps the value of the first edit, so that the calendar still finds
 * its own catalog. An edit of any other field needs a rule of its own, and the replay refuses it. An exam whose steps or
 * points change is refused as well.
 */
export function recordMathGoalEditions(live: MathCatalog, before: MathCatalog, layer: GoalEditionLayer | undefined): GoalEditionLayer | undefined {
  const former = new Map(before.goals?.map(goal => [goal.id, goal] as const))
  const goals = structuredClone(layer?.goals ?? {})
  for (const goal of live.goals ?? []) {
    const old = former.get(goal.id)
    if (!old || !goal.id || goal.type !== 'atomic') continue
    const previous = goals[goal.id]?.previous ?? {}
    for (const key of [...editedTexts, ...editedLists]) {
      if (!same(old[key], goal[key]) && !(key in previous)) Object.assign(previous, { [key]: old[key] })
      if (key in previous && same(previous[key], goal[key])) delete previous[key]
    }
    const [oldPicture, picture] = [pictureOf(old), pictureOf(goal)]
    const data: Record<string, string | null> = { ...previous.picture }
    for (const key of editedPictureFields) {
      const [was, is] = [oldPicture?.[key] ?? null, picture?.[key] ?? null] as (string | null)[]
      if (oldPicture && picture && was !== is && !(key in data)) data[key] = was
      if (key in data && data[key] === is) delete data[key]
    }
    if (Object.keys(data).length) previous.picture = data
    else delete previous.picture
    const [oldExam, exam] = [old.examData, goal.examData] as (Record<string, unknown> | undefined)[]
    const wording: Record<string, unknown> = { ...previous.exam }
    for (const key of oldExam && exam ? editedExamFields : []) {
      if (!same(oldExam![key], exam![key]) && !(key in wording)) wording[key] = oldExam![key]
      if (key in wording && same(wording[key], exam![key])) delete wording[key]
    }
    if (Object.keys(wording).length) previous.exam = wording
    else delete previous.exam
    if (Object.keys(previous).length) goals[goal.id] = { currentSha256: goals[goal.id]?.currentSha256 ?? '', previous }
    else delete goals[goal.id]
  }
  return Object.keys(goals).length ? { goals, previousCatalogSha256WithoutLearningUnits: layer?.previousCatalogSha256WithoutLearningUnits ?? '' } : undefined
}

/** Undo just the two appended prerequisites before checking the earlier task and image pins. */
function restoreApplicationPreparations(
  catalog: MathCatalog, change: MathCoursePrerequisiteDelta['pathB']['applicationPreparations'],
) {
  // Part C joins disjoint events. Sampling without replacement needs unordered selections.
  const applications = [
    ['da541e89-01bf-5d65-895d-c1bb86793e1f', '71d1fd4d-8471-5f25-94a0-4c531a74783c'],
    ['1462c189-8679-5f32-bf58-6e81e99e4635', '1b67aeb4-2a55-531f-94da-283b4e3df5f1'],
  ] as const
  const pins = change?.currentSha256ByGoalId
  if (!change || Object.keys(change).length !== 2 || !pins || Object.keys(pins).length !== applications.length) {
    throw new Error('Invalid Mathematics Path B application set')
  }
  const goals = new Map(catalog.goals?.map(goal => [goal.id, goal] as const))
  for (const [id, preparation] of applications) {
    const goal = goals.get(id)
    if (!goal || !identifiers(goal.requires) || goal.requires.at(-1) !== preparation
      || !goals.has(preparation) || differs(goal, pins, id)) {
      throw new Error('Invalid Mathematics Path B application: ' + id)
    }
    goal.requires = goal.requires.slice(0, -1)
  }
  if (differs(catalog, change, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics Path B applications do not restore the previous catalog')
  }
}

/** Derive the three former image URLs and restore their four metadata fields. */
function restorePathBVisualizations(catalog: MathCatalog, change: MathCoursePrerequisiteDelta['pathB']['visualizations']) {
  const images = [
    ['5927ca6a-91d5-4541-84e9-833bbb2cd7df', 'png'],
    ['837b015a-c2a2-5f31-831c-ae16ee2ee6ce', 'png'],
    ['d8305a49-6d45-52aa-ab88-9163c3b9f198', 'jpg'],
  ]
  const fields = ['provider', 'description', 'altText', 'license'] as const
  if (!change?.links || Object.keys(change).length !== 2 || Object.keys(change.links).length !== images.length) {
    throw new Error('Invalid Mathematics Path B visualization set')
  }
  for (const [id, suffix] of images) {
    const base = `/assets/goal-visualizations/mathematik/${id}/${id}`
    const resources = catalog.goals?.find(goal => goal.id === id)?.resourceLinks
    const link = Array.isArray(resources) && resources.length === 1 ? resources[0] : undefined
    const item = change.links[id]
    const old = item?.previous
    if (!old || Object.keys(old).length !== fields.length || Object.keys(item).length !== 2
      || link?.type !== 'goal-visualization' || link.resourceType !== 'image' || link.role !== 'primary'
      || link.skillpilotId !== id || link.url !== `${base}.verteilungen-20261218.png`
      || differs(link, item, 'currentSha256')
      || fields.some(k => typeof old[k] !== 'string' || !old[k].trim()
        || typeof link[k] !== 'string' || !link[k].trim() || link[k].trim() === old[k].trim())) {
      throw new Error('Invalid Mathematics Path B visualization: ' + id)
    }
    Object.assign(link, old, { url: `${base}.${suffix}` })
  }
  if (differs(catalog, change, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics Path B visualizations do not restore the previous catalog')
  }
}

/** Four preparations remain assessed. Part 2 requires the normal approximation itself. */
function restoreDistributionRequires(
  goals: Map<string | undefined, NonNullable<MathCatalog['goals']>[number]>,
  change: MathCoursePrerequisiteDelta['pathB']['distributionAssessment'],
) {
  const id = '9cf020ee-4f6b-554e-97d6-eca3e2aabe99'
  const binomial = '66f432e9-22d3-51a9-8787-35f91db30616'
  const approximation = '44dba16e-2e86-56be-974b-a62093ef9211'
  const via = new Map([
    [binomial, approximation],
    ['8c32d941-b51c-5663-951c-a610f8900f76', approximation],
    ['d81bc960-4eff-5c87-90b8-fec8e1cb8b3a', '837b015a-c2a2-5f31-831c-ae16ee2ee6ce'],
    ['5927ca6a-91d5-4541-84e9-833bbb2cd7df', '6053aeda-84f7-4c2c-98d7-1753a7e26dcc'],
  ])
  const task = goals.get(id)
  const exam = task?.examData as { reviewStatus?: string; coveredGoalIds?: string[] } | undefined
  const old = change?.previousRequires
  const covered = exam?.coveredGoalIds
  if (!identifiers(old) || Object.keys(change).length !== 3 || change.goalId !== id
    || task?.type !== 'atomic' || 'nodeKind' in task || !Array.isArray(task.contains) || task.contains.length
    || differs(task, change, 'currentSha256') || exam?.reviewStatus !== 'released'
    || !identifiers(covered) || old.some(key => !covered.includes(key))
    || [...via.keys()].some(key => !old.includes(key)) || !identifiers(task.requires)
    || old.includes(approximation)) {
    throw new Error('Invalid Mathematics Path B distribution assessment')
  }
  const expected = old.map(key => key === binomial ? approximation : key).filter(key => !via.has(key))
  if (JSON.stringify(task.requires) !== JSON.stringify(expected)) {
    throw new Error('Invalid Mathematics Path B distribution assessment')
  }
  for (const [target, witness] of via) {
    const requires = goals.get(witness)?.requires
    if (!task.requires.includes(witness) || !identifiers(requires) || !requires.includes(target)) {
      throw new Error('Missing Mathematics Path B distribution prerequisite via ' + witness)
    }
  }
  task.requires = [...old]
}

/** Recover the calendar input on a copy. All digests cover every projected catalog field. */
export function replayMathCoursePrerequisites<T extends MathCatalog>(live: T, delta: MathCoursePrerequisiteDelta): T {
  if (differs(live, delta, 'currentCatalogSha256WithoutLearningUnits')) {
    throw new Error('Unreviewed Mathematics course catalog')
  }
  const { pathB, ...earlier } = delta
  const previous = structuredClone(live)
  if (delta.courseTasks) removeCourseTasks(previous, delta.courseTasks)
  if (delta.goalEditions) restoreGoalEditions(previous, delta.goalEditions)
  if (delta.courseGoals) {
    removeCourseGoals(previous, delta.courseGoals.goals, (goal, pin) => differs(goal, pin, 'currentSha256'))
    if (differs(previous, delta.courseGoals, 'previousCatalogSha256WithoutLearningUnits')) {
      throw new Error('Mathematics course goals do not restore the previous catalog')
    }
  }
  for (const layer of [...delta.assessmentEditions ?? []].reverse()) restoreAssessmentEditions(previous, layer)
  if ('q3Assessments' in delta) restoreQ3Assessments(previous, delta.q3Assessments)
  if ('applicationPreparations' in pathB) restoreApplicationPreparations(previous, pathB.applicationPreparations)
  if ('visualizations' in pathB) restorePathBVisualizations(previous, pathB.visualizations)
  const rows = previous.goals ?? []
  const root = rows.find(goal => goal.id === 'c01b1ce9-a667-4a46-b251-ec33ae602b15')
  const ids = pathB.assessments.map(pin => pin.goalId)
  if (!ids.length || !identifiers(ids) || root?.type !== 'cluster' || !Array.isArray(root.contains)
    || JSON.stringify(root.contains.slice(-ids.length)) !== JSON.stringify(ids)
    || JSON.stringify(rows.slice(-ids.length).map(g => g.id)) !== JSON.stringify(ids)) {
    throw new Error('Invalid Mathematics Path B assessment order')
  }
  const covered = new Set<string>()
  for (const [index, task] of rows.splice(-ids.length).entries()) {
    const exam = task.examData as { reviewStatus?: string; coveredGoalIds?: string[] } | undefined
    if (task.type !== 'atomic' || task.nodeKind !== 'exam' || !Array.isArray(task.contains) || task.contains.length
      || exam?.reviewStatus !== 'released' || differs(task, pathB.assessments[index], 'releasedSha256')) {
      throw new Error('Invalid Mathematics Path B assessment: ' + task.id)
    }
    for (const id of exam.coveredGoalIds ?? []) covered.add(id)
  }
  root.contains.splice(-ids.length)
  const goals = new Map(rows.map(goal => [goal.id, goal] as const))
  if (ids.some(id => goals.has(id)) || rows.some(g => g.contains?.some(key => ids.includes(key)))) {
    throw new Error('Duplicate Mathematics Path B assessment')
  }
  restoreDistributionRequires(goals, pathB.distributionAssessment)
  for (const [id, skill] of Object.entries(pathB.skills)) {
    const old = skill.previous
    const goal = goals.get(id)
    const keys = Object.keys(old)
    const text = ['description', 'descriptionEn'] as const
    if (!covered.has(id) || goal?.type !== 'atomic' || goal.nodeKind || goal.examData != null
      || differs(goal, skill, 'currentSha256') || !keys.length
      || keys.some(k => k !== 'description' && k !== 'descriptionEn' && k !== 'requires')
      || (text.some(k => keys.includes(k)) && text.some(k => typeof old[k] !== 'string' || !old[k].trim()
        || typeof goal[k] !== 'string' || !goal[k].trim() || goal[k] === old[k]))
      || (keys.includes('requires') && (!identifiers(old.requires) || !identifiers(goal.requires)
        || JSON.stringify(old.requires) === JSON.stringify(goal.requires)))) {
      throw new Error('Invalid Mathematics Path B skill: ' + id)
    }
    Object.assign(goal, structuredClone(old))
  }
  const deckRules = new Map([
    ['ffbdd7a9-45c6-54f1-988c-58256ca05eeb', new Set(
      ['04', '06', '13', '14', '15'].map(number => `srs-deck-rule:regular:math_stoch_c${number}`),
    )],
    ['4eefbd04-9e49-41ea-a087-9ad6ac71ec5a', new Set([
      'srs-deck-rule:regular:math_seki_c13',
      'srs-deck-rule:covered:math_seki_c13:ffbdd7a9-45c6-54f1-988c-58256ca05eeb:math_stoch_c06',
    ])],
  ])
  if (Object.keys(pathB.decks).length !== deckRules.size) throw new Error('Invalid Mathematics Path B deck set')
  for (const [id, rules] of deckRules) {
    const deck = goals.get(id)
    const tags = deck?.tags
    if (deck?.type !== 'atomic' || deck.nodeKind !== 'memory' || deck.examData != null
      || differs(deck, pathB.decks, id) || !identifiers(tags)
      || tags.filter(tag => tag.startsWith('srs-deck-rule:')).length !== rules.size
      || [...rules].some(rule => !tags.includes(rule))) {
      throw new Error('Invalid Mathematics Path B deck: ' + id)
    }
    deck.tags = tags.filter(tag => !rules.has(tag))
  }
  // The earlier catalog includes the harmonic assessment. Verify it before touching any older release.
  const pins = { ...earlier, currentCatalogSha256WithoutLearningUnits: pathB.previousCatalogSha256WithoutLearningUnits }
  const before = replayEarlierMathCourse(previous, pins)
  if (renewing) {
    const { currentCatalogSha256WithoutLearningUnits: pathBefore, ...renewed } = pins
    pathB.previousCatalogSha256WithoutLearningUnits = pathBefore
    Object.assign(delta, renewed)
  }
  return before
}

export function replayEarlierMathCourse<T extends MathCatalog>(live: T,
  delta: Omit<MathCoursePrerequisiteDelta, 'pathB'>): T {
  if (differs(live, delta, 'currentCatalogSha256WithoutLearningUnits')) {
    throw new Error('Unreviewed Mathematics course catalog')
  }
  const previous = structuredClone(live)
  // Only the released harmonic series task and the last edge of the subject root were appended.
  const harmonicId = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'
  const rows = previous.goals ?? []
  const task = rows.at(-1)
  const parent = rows.find(goal => goal.id === 'c01b1ce9-a667-4a46-b251-ec33ae602b15')
  if (task?.id !== harmonicId || task.type !== 'atomic' || task.nodeKind !== 'exam'
    || (task.examData as { reviewStatus?: string } | undefined)?.reviewStatus !== 'released'
    || differs(task, delta, 'harmonicAssessmentSha256') || parent?.type !== 'cluster'
    || !Array.isArray(parent.contains) || parent.contains.at(-1) !== task.id) {
    throw new Error('Invalid Mathematics harmonic assessment')
  }
  rows.pop()
  parent.contains.pop()
  if (rows.some(goal => goal.id === harmonicId || goal.contains?.includes(harmonicId))
    || differs(previous, delta, 'beforeHarmonicAssessmentSha256WithoutLearningUnits')) {
    throw new Error('Mathematics harmonic assessment does not restore the previous catalog')
  }
  const goals = new Map(rows.map(goal => [goal.id, goal] as const))
  // Replay only the changed fields of the Mathematics orientation, preserving path IDs and order.
  const opening = goals.get('71cec9fb-3751-4d61-8b34-c5adbbf6e5f2')
  const data = opening?.extendedData as { orientationOutlook?: { paths?: { id: string }[] } } | undefined
  const paths = data?.orientationOutlook?.paths
  const earlier = delta.previousOrientationByPathId
  if (opening?.semanticKind !== 'orientation' || !Array.isArray(paths) || !paths.length
    || paths.length !== Object.keys(earlier).length || new Set(paths.map(p => p.id)).size !== paths.length) {
    throw new Error('Invalid Mathematics course outlook')
  }
  const fields = ['learningOutlook', 'learningOutlookEn', 'practicalContextsEn', 'entryGoalIds', 'milestoneGoalIds']
  for (const path of paths) {
    const change = earlier[path.id]
    if (!change || Object.keys(change).length !== fields.length || fields.some(k => !Object.hasOwn(change, k))) {
      throw new Error('Invalid Mathematics course outlook change')
    }
    Object.assign(path, structuredClone(change))
  }
  if (differs(previous, delta, 'beforeOutlookSha256WithoutLearningUnits')) {
    throw new Error('Mathematics course outlook does not restore the previous catalog')
  }
  for (const [id, requires] of Object.entries(delta.previousRequiresByGoalId)) {
    const goal = goals.get(id)
    if (goal?.type !== 'atomic' || goal.nodeKind || goal.examData || !Array.isArray(goal.requires)
      || !Array.isArray(requires) || JSON.stringify(goal.requires) === JSON.stringify(requires)) {
      throw new Error('Invalid Mathematics course prerequisite change: ' + id)
    }
    goal.requires = [...requires]
  }
  // The revised descriptions make three learning goals more precise in both languages.
  for (const [id, text] of Object.entries(delta.previousDescriptionsByGoalId)) {
    const goal = goals.get(id)
    if (![
      'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180', 'c72a8032-71f6-56ed-a896-06ae435ff2ec',
      '8823e26e-694c-581b-9adf-4db7db6f43c9',
    ].includes(id)
      || goal?.type !== 'atomic' || goal.nodeKind || goal.examData || Object.keys(text).length !== 2
      || typeof text.description !== 'string' || typeof text.descriptionEn !== 'string'
      || goal.description === text.description || goal.descriptionEn === text.descriptionEn) {
      throw new Error('Invalid Mathematics course description change: ' + id)
    }
    goal.description = text.description
    goal.descriptionEn = text.descriptionEn
  }
  // The bus model and enclosure tasks gained explicit preparation for the
  // checks and strategy already asked for. Their assessment data stays intact.
  for (const [id, added] of Object.entries(delta.addedAssessmentRequiresByGoalId)) {
    const task = goals.get(id)
    if (!['0c44524c-f617-5076-8acf-729cd5515c14', 'f77b9b40-6afc-5d9e-821e-79903bbbcb94'].includes(id)
      || task?.type !== 'atomic' || !task.examData || !Array.isArray(task.requires)
      || !Array.isArray(added) || !added.length
      || JSON.stringify(task.requires.slice(-added.length)) !== JSON.stringify(added)) {
      throw new Error('Invalid Mathematics assessment prerequisite change: ' + id)
    }
    task.requires = task.requires.slice(0, -added.length)
  }
  // The two decks now wait for the origins of the individual cards. Only
  // the earlier calendar used one prerequisite for the entire deck.
  for (const [deck, id, prerequisite] of [
    [delta.stochasticsDeck, 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb', '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'],
    [delta.linearAlgebraDeck, 'bd55594a-3e06-5097-8324-4f2f1349fd2a', 'b9bbd2a8-1379-5ffb-817f-41467d48abef'],
  ] as const) {
    const cards = goals.get(deck.goalId)
    if (deck.goalId !== id || !Array.isArray(deck.previousRequires) || deck.previousRequires.length !== 1
      || deck.previousRequires[0] !== prerequisite
      || cards?.type !== 'atomic' || cards.nodeKind !== 'memory' || cards.examData != null
      || !Array.isArray(cards.requires) || cards.requires.length !== 0) {
      throw new Error('Invalid Mathematics deck predecessor: ' + id)
    }
    cards.requires = [...deck.previousRequires]
  }
  // The new prerequisite for oblique prisms makes the right prism and
  // its catalog parent applicable in Bavaria. Restore only that projection.
  const { goalId, clusterId } = delta.bavarianPrism
  if (goals.get(goalId)?.type !== 'atomic' || !goals.get(clusterId)?.contains?.includes(goalId)) {
    throw new Error('Invalid Mathematics prism hierarchy')
  }
  for (const id of [goalId, clusterId]) {
    const jurisdictions = goals.get(id)?.applicability?.jurisdiction
    if (jurisdictions?.filter(value => value === 'DE-BY').length !== 1) {
      throw new Error('Unexpected Mathematics prism applicability: ' + id)
    }
    jurisdictions.splice(jurisdictions.indexOf('DE-BY'), 1)
  }
  if (differs(previous, delta, 'previousCatalogSha256WithoutLearningUnits')) {
    throw new Error('Mathematics course prerequisites do not restore the previous catalog')
  }
  return previous
}

/**
 * Replay the authored stage/assessment placements from the separately retained
 * policy, never from the output being checked. Both the ordinary generator result
 * and the repaired result are pinned. The usual goal-set, prerequisite and
 * composition checks still validate the repaired tree before comparing/writing it.
 */
export function replayMathDurationStagePlacements<T extends { viewId: string; rootNodes: unknown[] }>(
  view: T,
  fileName: string,
  canonicalSha256: string,
  policy: MathDurationStagePlacementPolicy,
): T {
  if (policy.schemaVersion !== 1 || policy.canonicalSha256WithoutLearningUnitLayer !== canonicalSha256) {
    throw new Error('Invalid Mathematics duration stage-placement policy input')
  }
  const entries = policy.views.filter(entry => entry.fileName === fileName)
  if (entries.length !== 1 || entries[0].viewId !== view.viewId) {
    throw new Error(`Missing or duplicate Mathematics duration stage-placement policy: ${fileName}`)
  }
  const repair = entries[0]
  if (mathDurationViewSha256(view) !== repair.generatedSha256) {
    throw new Error(`Unexpected Mathematics duration generation before stage placements: ${fileName}`)
  }
  const result = structuredClone(view)
  for (const operation of repair.operations) {
    const rootNodes = result.rootNodes as Node[]
    const parents: Node[] = []
    const visit = (nodes: Node[]): void => {
      for (const node of nodes) {
        if (node.kind !== 'structure') continue
        if (node.id === operation.parentId) parents.push(node)
        visit(node.children ?? [])
      }
    }
    if (operation.parentId !== null) visit(rootNodes)
    if (operation.parentId !== null && parents.length !== 1) {
      throw new Error(`Invalid stage-placement parent ${operation.parentId} in ${fileName}`)
    }
    const children = operation.parentId === null ? rootNodes : parents[0].children!
    if (!Number.isInteger(operation.index) || !Number.isInteger(operation.deleteCount)
      || operation.index < 0 || operation.deleteCount < 0
      || operation.index + operation.deleteCount > children.length) {
      throw new Error(`Invalid stage-placement splice in ${fileName}`)
    }
    const nodes = operation.insertNodeKeys.map(key => {
      if (!Object.hasOwn(policy.nodes, key)) throw new Error(`Unknown stage-placement node ${key}`)
      return structuredClone(policy.nodes[key])
    })
    children.splice(operation.index, operation.deleteCount, ...nodes)
  }
  if (mathDurationViewSha256(result) !== repair.resultSha256) {
    throw new Error(`Unexpected Mathematics duration stage-placement result: ${fileName}`)
  }
  return result
}
