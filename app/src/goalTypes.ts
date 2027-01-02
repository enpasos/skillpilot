import type { LearningGoal } from './landscapeTypes'
import { isFlashcardDeckGoal } from './utils/srsTags'

export type CourseLevel = string
export type PhaseCode =
  | 'GLOBAL'
  | 'E' | 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Abitur'
  | 'S0' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9' | 'S10' | 'S11' | 'S12' | 'S13' | 'S14'
  | 'Pflichtbereich' | 'Wahlpflichtbereich' | 'Wahlbereich' | 'Bachelorarbeit' | 'Programm'
  | 'Modul' | 'Module'
  | 'GOP' | 'Bachelorprüfung' | 'Studienleistung' | 'Grundlagenphase' | 'Vertiefungsphase'
  | 'J1' | 'J2' | 'J3' | 'J4' | 'J5' | 'J6' | 'J7' | 'J8' | 'J9' | 'J10' | 'J11' | 'J12' | 'J13'
  | 'J1' | 'J2' | 'J3' | 'J4' | 'J5' | 'J6' | 'J7' | 'J8' | 'J9' | 'J10' | 'J11' | 'J12' | 'J13'
export type Leitidee = 'L1' | 'L2' | 'L3' | 'L4' | 'L5'

export interface NavigationSource { id: string; title: string; kind: 'canonicalSubtree' }

/**
 * The place of a task that the rule "a task belongs to the unit of what it examines" moved into a unit, among the tasks
 * moved into that unit (`utils/taskUnitPlacement.ts`). Runtime-only data: a symbol key, which no authored, stored or
 * serialized goal can carry (JSON and `structuredClone` drop it; object spread keeps it).
 */
export const MOVED_TASK_RANK: unique symbol = Symbol('movedTaskRank')

/**
 * A section that the same rule left without a goal, so that no tree shows it. The planning of a teacher keeps it with
 * the tasks it held, because an older plan can still name it (`utils/trainerTree.ts`). Runtime-only data as well.
 */
export const FORMER_SECTION: unique symbol = Symbol('formerSection')

export interface UiGoal {
  /** Set only by the task placement on the learner's tree: see `MOVED_TASK_RANK`. */
  [MOVED_TASK_RANK]?: number
  /** Set only by the trees of the teacher area: see `FORMER_SECTION`. */
  [FORMER_SECTION]?: true
  /** Explicit canonicalSubtree references in this composition placement. */
  compositionSubtrees?: { id: string; title: string }[]
  /** Sources of a child placed directly here by the learner navigation projection. */
  childNavigationSources?: ReadonlyMap<string, NavigationSource[]>
  id: string
  /** Original single-atom acquisition folder in this personal view. */
  preparationSource?: { id: string; title: string }
  /** Display state derived exclusively from the learner API's closed target basis. */
  personalCurriculumProjection?: {
    revision: 'atomic-prerequisite-learning-v1'
    role: 'target' | 'structure'
    requiredByPath?: string[]
    presentationOnly?: true
  }
  landscapeId?: string
  title: string
  description: string
  phase: PhaseCode
  themenfeld: string
  area: string
  level: number
  core: boolean
  weight: number
  tags?: string[]
  leitideen: Leitidee[]
  kompetenzen: string[]
  sourceRef: string
  requires: string[]
  contains: string[]
  examples: string[]
  resourceLinks?: import('./landscapeTypes').ResourceLink[]
  applicability?: import('./landscapeTypes').ApplicabilityMap
  competencyRefs?: string[]
  effectiveRequires?: string[]
  inheritedRequires?: string[]
  extendedData?: Record<string, unknown>
  /** Release metadata of an exam; its course level is what the backend's course filter reads besides the tags. */
  release?: import('./landscapeTypes').ReleaseMetadata
  examData?: import('./landscapeTypes').ExamData
  experimentData?: import('./landscapeTypes').ExperimentData
  semanticAtomic?: boolean
  semanticKind?: import('./landscapeTypes').SemanticKind
  /** Explicit node type ("atomic" | "cluster"), optional for backward compatibility. */
  type?: 'atomic' | 'cluster'
  /** Explicit node kind ("exam" | "tutor" | "memory"), optional for backward compatibility. */
  nodeKind?: 'exam' | 'tutor' | 'memory'
}

/** A displayed cluster retains its kind when its children are hidden. A deck goal is a memory goal by the
 * backend's deck rule (`isFlashcardDeckGoal`), also without `nodeKind: "memory"`; an opening by the backend's
 * opening rule (`isOrientationGoal`), also without the legacy tags. */
export function learnerGoalPresentationKind(goal: UiGoal, original?: UiGoal, visibleChildCount = 0) {
  const cluster = goal.type === 'cluster' || goal.contains.length > 0 || visibleChildCount > 0
    || original?.type === 'cluster' || (original?.contains.length ?? 0) > 0
  return cluster ? 'cluster' : goal.nodeKind === 'exam' || goal.examData ? 'assessment'
    : goal.nodeKind === 'memory' || isFlashcardDeckGoal(goal) ? 'memory'
      : isOrientationGoal(goal) ? 'motivation' : 'goal'
}

/** A unit's opening, by the backend's rule (`LearnerService.isOrientationGoal`): the semantic kind
 * `orientation`, or without a semantic kind the legacy `orientation` or `motivation` tag. */
export function isOrientationGoal(goal: Pick<UiGoal, 'semanticKind' | 'tags'> | null | undefined): boolean {
  if (!goal) return false
  const semanticKind = goal.semanticKind?.trim()
  if (semanticKind) return semanticKind.toLowerCase() === 'orientation'
  return (goal.tags ?? []).some(tag => typeof tag === 'string' && ['orientation', 'motivation'].includes(tag.trim().toLowerCase()))
}

function demandLevelToNumber(level: string): number {
  if (level === 'AB1') return 1
  if (level === 'AB2') return 2
  if (level === 'AB3') return 3
  const parsed = Number(level)
  return Number.isFinite(parsed) ? Number(parsed) : 2
}

/**
 * The title in the language of the curriculum, also where the tree shows a section by its English name. The stored plan of
 * a learner takes this one, because its learner may read another language than the teacher.
 */
export function sourceTitle(goal: UiGoal): string
export function sourceTitle(goal: UiGoal | undefined): string | undefined
export function sourceTitle(goal: UiGoal | undefined) {
  const title = goal?.extendedData?.compositionMainTitle
  return typeof title === 'string' ? title : goal?.title
}

export function convertLearningGoal(
  goal: LearningGoal,
  origin?: { landscapeId?: string },
): UiGoal {
  const tags = Array.isArray(goal.tags) ? [...goal.tags] : []
  const cl = (goal as { courseLevel?: string }).courseLevel
  if (cl === 'GK') {
    if (!tags.includes('GK')) tags.push('GK')
  } else if (cl === 'LK') {
    if (!tags.includes('LK')) tags.push('LK')
  } else if (cl === 'both') {
    if (!tags.includes('GK')) tags.push('GK')
    if (!tags.includes('LK')) tags.push('LK')
  }

  const dim = goal.dimensionTags
  const nodeType = goal.type ?? ((goal.contains && goal.contains.length > 0) ? 'cluster' : 'atomic')
  const nodeKind = goal.nodeKind ?? (goal.examData ? 'exam' : 'tutor')
  const inferredCore = typeof goal.core === 'boolean' ? goal.core : tags.includes('GK')
  return {
    id: goal.id,
    landscapeId: origin?.landscapeId,
    title: goal.title,
    description: goal.description,
    phase: (dim?.phase as PhaseCode) ?? (goal.phase as PhaseCode) ?? 'GLOBAL',
    themenfeld: dim?.topicCode ?? goal.themenfeld ?? '',
    area: dim?.area ?? '',
    level: demandLevelToNumber(dim?.demandLevel ?? ''),
    core: inferredCore,
    weight: goal.weight,
    tags,
    leitideen: (dim?.guidingIdeas as Leitidee[]) ?? (goal.leitideen as Leitidee[]) ?? [],
    kompetenzen: dim?.processCompetencies ?? goal.kompetenzen ?? [],
    sourceRef: goal.sourceRef ?? '',
    requires: goal.requires ?? [],
    contains: goal.contains ?? [],
    examples: goal.examples ?? [],
    resourceLinks: goal.resourceLinks,
    applicability: goal.applicability,
    competencyRefs: goal.competencyRefs ?? [],
    effectiveRequires: goal.requires ?? [],
    inheritedRequires: [],
    extendedData: goal.extendedData,
    ...(goal.release ? { release: goal.release } : {}),
    examData: goal.examData,
    experimentData: goal.experimentData,
    semanticAtomic: goal.semanticAtomic,
    semanticKind: goal.semanticKind,
    type: nodeType,
    nodeKind
  }
}

export interface ExternalRequirement {
  landscapeId: string
  landscapeTitle: string
  subject?: string
  goalId: string
  goalTitle: string
}
