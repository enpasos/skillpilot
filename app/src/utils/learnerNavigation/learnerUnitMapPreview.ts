import { isUnitMaterialSource } from '../unitLearningMaterial'
import type { StagePlan, StagePlanStructureBinding, StagePlanUnit } from '../stagePlan'
import type { UiGoal } from '../../goalTypes'
import type { MapPracticeMaterial } from '../../components/learningUnitMap/types'
import type { GoalPlacement, ProgramUnit, SkillLandscape } from '../../landscapeTypes'
import { isCompositionStructureNode } from '../treeProjectionRuntime'
import { isCatalogUnitByRule } from '../catalogUnitsByRule'
import { declaresEveryAtomInOneLearningUnit, deriveLearningUnitHierarchy } from '../learningUnitHierarchy'
import { compositionSiblingOrder } from '../unitStudyOrder'
import { isOrientationGoal } from '../../goalTypes'
import { projectViewLearningUnits, type ProjectedViewUnit } from '../compositionViewUnits'
import { learnerMapProjectionSignature } from './learnerMapProjection'
import { sharedPeriodSections } from './sharedPeriodSections'
import { buildLearnerUnitMapProjection, type LearnerMapMemberUnit, type LearnerMapUnitIdentity,
  type LearnerMapUnitOrder, type LearnerUnitMapFixture } from './learnerUnitMapProjection'
import { MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID, UNIT_MAP_INCLUDES_DECLARED_UNIT_COURSES, UNIT_MAP_LEARNING_MATERIALS,
  UNIT_MAP_PREVIEW_SUBJECT_IDS } from './learnerUnitMapPreviewSubjects'


export { MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID, UNIT_MAP_PREVIEW_SUBJECT_IDS } from './learnerUnitMapPreviewSubjects'

/**
 * PROVISIONAL stand-in until plan units are declared in the curriculum data
 * (concept §10.1, works F1/F2): the composition-view node IDs of the stage
 * sections. Each stage gets one unit key, so that Mathematics and Physics share
 * one map node per stage. Remove this table once the views declare plan units.
 */
export const PROVISIONAL_STAGE_PLAN_UNITS = [
  { key: 'sek1', label: { de: 'Sekundarstufe I', en: 'Lower secondary (Sek I)' },
    viewNodeIds: ['physics-seki', 'physics-bw-seki', 'sek1', 'sek-i', 'sek1-g8', 'sek1-g9',
      'rp-sek1-g8', 'rp-sek1-g9', 'sh-sek1-g8', 'sh-sek1-g9'] },
  { key: 'sek2', label: { de: 'Sekundarstufe II', en: 'Upper secondary (Sek II)' },
    viewNodeIds: ['physics-sekii-gk', 'physics-sekii-lk', 'physics-sekii-gk-lk', 'physics-bw-sekii', 'sek2-gk', 'sek2-lk', 'sek2-gk-lk', 'sek-ii',
      'kursstufe-gk', 'kursstufe-lk'] },
] as const

/** Stage order of the provisional plan units: each lies after the previous one. */
const STAGE_ORDER = PROVISIONAL_STAGE_PLAN_UNITS.map(stage => stage.key)
const stageByViewNodeId = new Map<string, (typeof PROVISIONAL_STAGE_PLAN_UNITS)[number]>(
  PROVISIONAL_STAGE_PLAN_UNITS.flatMap(stage => stage.viewNodeIds.map(nodeId => [nodeId, stage] as const)))

type HesseCompatibilityDuration = 'G8' | 'G9' | 'duration-neutral'
type HesseCompatibilityView = { landscapeId: string; duration?: HesseCompatibilityDuration }
/** Explicit preview compatibility records, not activated v1.3 plan bindings.
 * Duration-specific Physics identities use the source-backed G8 year nodes;
 * the retained neutral Physics views keep their G9 year nodes. */
const hesseCompatibilityViews = new Map<string, HesseCompatibilityView>()
const registerHesseCourseViews = (gk: string, lk: string, record: HesseCompatibilityView) => {
  for (const id of [gk, lk, `merged:${lk}+${gk}`, `merged:${gk}+${lk}`]) hesseCompatibilityViews.set(id, record)
}
for (const [suffix, duration] of [['', undefined], ['-g8', 'G8'], ['-g9', 'G9']] as const) {
  registerHesseCourseViews(`de-he-gym-math-gk${suffix}`, `de-he-gym-math-lk${suffix}`,
    { landscapeId: MATHEMATICS_LANDSCAPE_ID, duration })
}
registerHesseCourseViews('de-he-gym-sekii-math-gk', 'de-he-gym-sekii-math-lk', { landscapeId: MATHEMATICS_LANDSCAPE_ID })
for (const duration of ['G8', 'G9'] as const) hesseCompatibilityViews.set(`de-he-gym-seki-math-${duration.toLowerCase()}`,
  { landscapeId: MATHEMATICS_LANDSCAPE_ID, duration })
registerHesseCourseViews('de-he-gym-physics-gk', 'de-he-gym-physics-lk', { landscapeId: PHYSICS_LANDSCAPE_ID })
registerHesseCourseViews('de-he-gym-physics-gk-g8', 'de-he-gym-physics-lk-g8', { landscapeId: PHYSICS_LANDSCAPE_ID, duration: 'G8' })
hesseCompatibilityViews.set('de-he-gym-seki-physics-g8', { landscapeId: PHYSICS_LANDSCAPE_ID, duration: 'G8' })
registerHesseCourseViews('de-he-gym-physics-gk-g9', 'de-he-gym-physics-lk-g9', { landscapeId: PHYSICS_LANDSCAPE_ID, duration: 'G9' })
hesseCompatibilityViews.set('de-he-gym-seki-physics-g9', { landscapeId: PHYSICS_LANDSCAPE_ID, duration: 'G9' })
registerHesseCourseViews('de-he-gym-sekii-physics-gk', 'de-he-gym-sekii-physics-lk', { landscapeId: PHYSICS_LANDSCAPE_ID })

type ReviewedHesseCompatibilityIdentity = LearnerMapUnitIdentity & { calendar: string; position: number }
const hesseYearNodes = new Map<string, { year: number; duration?: HesseCompatibilityDuration }>()
for (const year of [5, 6, 7, 8, 9, 10]) for (const [suffix, duration] of [['', undefined], ['-g8', 'G8'], ['-g9', 'G9']] as const) {
  if (year === 10 && duration === 'G8') continue
  hesseYearNodes.set(`j${year}${suffix}`, { year, duration })
}
const hessePhaseNodes = new Map([
  ['e-phase', { phase: 'E', position: 0, de: 'Einführungsphase', en: 'Introductory phase' }],
  ['q1', { phase: 'Q1', position: 1, de: 'Q1', en: 'Q1' }],
  ['q2', { phase: 'Q2', position: 2, de: 'Q2', en: 'Q2' }],
  ['q3', { phase: 'Q3', position: 3, de: 'Q3', en: 'Q3' }],
  ['q4', { phase: 'Q4', position: 4, de: 'Q4', en: 'Q4' }],
  ['abitur', { phase: 'abitur', position: 5, de: 'Abiturprüfung', en: 'Abitur examination' }],
])
const hessePhysicsPhaseNodes = new Map([
  ['physics-e-phase', 'e-phase'], ['physics-q1', 'q1'], ['physics-q2', 'q2'],
  ['physics-q3', 'q3'], ['physics-q4', 'q4'], ['physics-he-abitur', 'abitur'],
])
const hessePhysicsYearNodes = new Map<string, { year: number; duration?: HesseCompatibilityDuration }>(
  [7, 8, 10].map(year => [`physics-he-seki-j${year}`, { year }]))
for (const year of [6, 7, 8, 9]) hessePhysicsYearNodes.set(`physics-he-seki-j${year}-g8`, { year, duration: 'G8' })

function deriveReviewedHesseCompatibilityIdentities(
  goals: ReadonlyMap<string, UiGoal>, visibleIds: ReadonlySet<string>, language: 'de' | 'en',
): Map<string, ReviewedHesseCompatibilityIdentity> {
  const durations = new Set<HesseCompatibilityDuration>()
  let hasMathematicsContext = false
  for (const [id, goal] of goals) {
    if (!visibleIds.has(id)) continue
    const view = hesseCompatibilityViews.get(viewId(goal))
    if (!view || view.landscapeId !== goal.landscapeId) continue
    if (view.landscapeId === MATHEMATICS_LANDSCAPE_ID) hasMathematicsContext = true
    if (view.duration) durations.add(view.duration)
  }
  if (!hasMathematicsContext || durations.size > 1) return new Map()
  // A neutral Physics view may join one explicit selected display context.
  // Ambiguous mixed-duration input never merges Physics with either duration.
  const selectedDuration = durations.size === 1 ? [...durations][0] : 'duration-neutral'
  const identities = new Map<string, ReviewedHesseCompatibilityIdentity>()
  for (const [id, goal] of goals) {
    const view = hesseCompatibilityViews.get(viewId(goal)), node = viewNodeId(goal)
    if (!visibleIds.has(id) || !view || view.landscapeId !== goal.landscapeId || !node) continue
    const mathYear = view.landscapeId === MATHEMATICS_LANDSCAPE_ID ? hesseYearNodes.get(node) : undefined
    const physicsYear = view.landscapeId === PHYSICS_LANDSCAPE_ID ? hessePhysicsYearNodes.get(node) : undefined
    if (mathYear?.duration && mathYear.duration !== view.duration) continue
    if (physicsYear && (physicsYear.duration === 'G8' ? view.duration !== 'G8' : view.duration === 'G8')) continue
    if (view.duration === 'G8' && mathYear?.year === 10) continue
    const duration = view.duration ?? selectedDuration
    const prefix = `he-compat:${duration}`
    const year = mathYear?.year ?? physicsYear?.year
    if (year !== undefined) {
      identities.set(id, { key: `${prefix}:year:${year}`, calendar: `${prefix}:years`, position: year,
        label: language === 'en' ? `Year ${year}` : `Jahrgangsstufe ${year}` })
      continue
    }
    const phase = hessePhaseNodes.get(view.landscapeId === MATHEMATICS_LANDSCAPE_ID ? node : hessePhysicsPhaseNodes.get(node) ?? '')
    if (phase) identities.set(id, { key: `${prefix}:phase:${phase.phase}`, calendar: `${prefix}:phases`, position: phase.position,
      label: phase[language] })
  }
  return identities
}

export interface LearnerUnitMapLandscapeSource {
  /** The delivered goals of the landscape; with them the unit layer is checked goal by goal. */
  goals?: readonly Pick<UiGoal, 'id' | 'type'>[]
  meta?: { landscapeId?: string; title?: string; programUnits?: readonly ProgramUnit[]; goalPlacements?: readonly GoalPlacement[]
    learningUnitCoverage?: 'partial' | 'complete'
    personalCurriculumProjection?: SkillLandscape['personalCurriculumProjection'] }
}

/**
 * A subject supplying prerequisites alone has no course of its own on the map.
 * Its goals live in the units that need them. Keep at least one course visible,
 * including after a profile change. Missing scope metadata implies no restriction.
 * `courseIds` of the map name the subjects with a course here: a subject can also have targets
 * only because the course of another subject teaches whole blocks of it.
 */
export function learnerMapSubjectFilter(subjects: readonly string[], hidden: readonly string[],
  sources: readonly LearnerUnitMapLandscapeSource[] = [], courseIds: readonly string[] = subjects) {
  const preparation = new Set([...sources.flatMap(({ meta }) => {
    const scope = meta?.personalCurriculumProjection
    return meta?.landscapeId && scope?.seedAtomicGoalIds?.length === 0 && scope.targetGoalIds?.length
      ? [meta.landscapeId] : []
  }), ...subjects.filter(id => !courseIds.includes(id))])
  const courses = subjects.filter(id => !preparation.has(id))
  const selectable = courses.length ? courses : subjects
  const visible = subjects.filter(id => !hidden.includes(id))
  const shown = visible.some(id => selectable.includes(id)) ? visible : subjects
  const active = selectable.filter(id => shown.includes(id))
  return { shown, preparation, locked: active.length === 1 ? active[0] : undefined }
}

/**
 * Landscapes the map covers: the preview subjects (Mathematics and Physics, also where their coverage is partial),
 * every course whose own data declares a learning unit for each atomic goal (`learningUnitCoverage: 'complete'`),
 * and every landscape with a view whose derived unit coverage is complete. The statement alone is not trusted:
 * where the source carries its goals, each atomic goal must have exactly one owning learning unit. A partial unit
 * layer does not qualify, because its remaining goals would have no unit. A course whose catalog units come
 * through a composition view does not qualify yet: a view can place a goal outside the unit that owns it.
 * A subject without a section of its own comes with the covered courses whose sections hold its goals.
 */
export function learnerUnitMapSubjectIds(landscapeSources: readonly LearnerUnitMapLandscapeSource[] = [],
  goalIndexAll?: ReadonlyMap<string, UiGoal>): string[] {
  const covered = new Set([...UNIT_MAP_PREVIEW_SUBJECT_IDS, ...declaredUnitCourseIds(landscapeSources, goalIndexAll),
    ...completeViewUnitLandscapeIds(goalIndexAll)])
  const sections = [...goalIndexAll?.values() ?? []].filter(isSection)
  const withSection = new Set(sections.map(({ landscapeId }) => landscapeId))
  const guests = sections.flatMap(({ landscapeId, contains }) => !covered.has(landscapeId!) ? [] : contains.flatMap(id => {
    const subject = goalIndexAll!.get(id)?.landscapeId
    return subject && !withSection.has(subject) ? [subject] : []
  }))
  return [...new Set([...covered, ...guests])]
}

/** A section of a composition view or a catalog unit that stands for one. */
const isSection = (goal: UiGoal) => isCompositionStructureNode(goal) || typeof goal.extendedData?.compositionAnchorNodeId === 'string'

/**
 * Landscapes with a view whose learning units cover the learner's delivered targets (Product Owner, 3 December 2026):
 * every section that holds a regular target is a unit, so coverage is a derived fact. A view qualifies exactly like a
 * course that states complete coverage when every delivered target has exactly one owning unit and none lies outside
 * every unit, whatever the view states; a stated "complete" that does not hold is a level 1 finding and qualifies
 * nothing. No subject list is extended: the test is the property.
 */
function completeViewUnitLandscapeIds(goalIndexAll?: ReadonlyMap<string, UiGoal>): Set<string> {
  const ids = new Set<string>()
  if (!goalIndexAll) return ids
  const views = new Map<string, string>()
  for (const goal of goalIndexAll.values()) {
    if (isSection(goal) && viewId(goal) && goal.landscapeId) views.set(viewId(goal), goal.landscapeId)
  }
  if (!views.size) return ids
  const placedBelow = new Set([...goalIndexAll.values()].flatMap(goal => goal.contains ?? []))
  for (const [view, landscapeId] of views) {
    if (ids.has(landscapeId)) continue
    // The roots of the tree: the root goals and every other goal the view places at its top level.
    const roots = [...goalIndexAll.values()].filter(goal => goal.landscapeId === landscapeId && (goal.tags?.includes('root')
      || (!placedBelow.has(goal.id) && viewId(goal) === view))).map(goal => goal.id)
    const projection = projectViewLearningUnits({ goals: goalIndexAll, roots, viewId: view, isOrientation: isOrientationGoal,
      childrenOf: id => (goalIndexAll.get(id)?.contains ?? []).filter(child => goalIndexAll.has(child)),
      isTarget: goal => !goal.preparationSource && !goal.personalCurriculumProjection?.presentationOnly })
    if (projection.units.length && projection.coverage === 'complete' && !projection.findings.some(finding => finding.level === 1)) ids.add(landscapeId)
  }
  return ids
}

/** The courses among the sources: landscapes whose own data declares a learning unit for each atomic goal. */
function declaredUnitCourseIds(landscapeSources: readonly LearnerUnitMapLandscapeSource[],
  goalIndexAll?: ReadonlyMap<string, UiGoal>): Set<string> {
  const ids = new Set<string>()
  if (!UNIT_MAP_INCLUDES_DECLARED_UNIT_COURSES) return ids
  // The landscape's goals as the reader sees them, composition views applied; the shared test refuses a viewed course.
  const viewGoals = new Map<string, UiGoal[]>()
  for (const goal of goalIndexAll?.values() ?? []) {
    if (goal.landscapeId && isCompositionStructureNode(goal)) viewGoals.set(goal.landscapeId, [...viewGoals.get(goal.landscapeId) ?? [], goal])
  }
  for (const source of landscapeSources) {
    const meta = source.meta
    if (meta?.landscapeId && declaresEveryAtomInOneLearningUnit({ ...source, viewGoals: viewGoals.get(meta.landscapeId) ?? [] })) {
      ids.add(meta.landscapeId)
    }
  }
  return ids
}

/** A selected plan and its verified v1.3 index records, not a second placement source.
 * Loading and digest validation belong to the shared production reader. */
export interface LearnerStagePlanMapContext {
  plan: StagePlan
  views: readonly { viewId: string; planIds: readonly string[]; structureBindings: readonly StagePlanStructureBinding[] }[]
}

export interface LearnerUnitMapPreviewInput {
  rootGoals: readonly UiGoal[]
  goalIndexAll: ReadonlyMap<string, UiGoal>
  visibleGoalIds: ReadonlySet<string>
  visibleChildrenByParent: ReadonlyMap<string, readonly string[]>
  /** Learner landscapes with their placement layer; learning units come from here. */
  landscapeSources?: readonly LearnerUnitMapLandscapeSource[]
  language?: 'de' | 'en'
  /** Bound views use only indexed plan structures as units; unbound views retain their compatibility sections. */
  stagePlanContext?: LearnerStagePlanMapContext
  /** The learning materials that bind a section (default: those of the build). */
  materials?: readonly MapPracticeMaterial[]
}

export interface LearnerUnitMapPreview {
  /** Deepest top-down step: the deepest nesting of view sections (0 without sections). */
  maxStep: number
  step: number
  units: Map<string, LearnerMapUnitIdentity>
  after: LearnerMapUnitOrder[]
  memberUnits: LearnerMapMemberUnit[]
}

// A catalog cluster that is a unit by rule (a subject delivered without a view) is its own node: its goal ID.
const viewNodeId = (goal: UiGoal) => typeof goal.extendedData?.compositionNodeId === 'string' ? goal.extendedData.compositionNodeId
  : isCatalogUnitByRule(goal) ? goal.extendedData!.compositionAnchorNodeId as string : undefined
/** A section of the learner's tree: a structure node of a view, or a catalog cluster that is a unit by rule. */
const isViewSection = (goal: UiGoal) => isCompositionStructureNode(goal) || isCatalogUnitByRule(goal)
const viewId = (goal: UiGoal) => typeof goal.extendedData?.compositionViewId === 'string' ? goal.extendedData.compositionViewId : ''
const metadataSignature = (value: unknown): string => JSON.stringify(value, (_key, entry: unknown) =>
  entry && typeof entry === 'object' && !Array.isArray(entry)
    ? Object.fromEntries(Object.entries(entry).sort(([left], [right]) => left.localeCompare(right))) : entry)

/** The repository reader has already checked the raw index and source pins.
 * Refuse mixed plan authorities rather than falling back to the provisional table. */
export function resolveLearnerStagePlanContext(goals: ReadonlyMap<string, UiGoal>): LearnerStagePlanMapContext | undefined {
  let selected: LearnerStagePlanMapContext | undefined
  let selectedIndex: string | undefined
  const views = new Map<string, LearnerStagePlanMapContext['views'][number]>()
  for (const goal of goals.values()) {
    const raw = goal.extendedData?.stagePlanProjection
    if (raw === undefined) continue
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid runtime stage-plan projection')
    const context = raw as LearnerStagePlanMapContext & { indexSource?: { path?: string; sha256?: string } }
    if (!context.plan?.planId || !Array.isArray(context.plan.units) || !Array.isArray(context.views)
      || !context.indexSource?.path || !/^sha256:[0-9a-f]{64}$/u.test(context.indexSource.sha256 ?? '')) {
      throw new Error('Missing verified runtime stage-plan authority')
    }
    const source = `${context.indexSource.path}:${context.indexSource.sha256}`
    if (selectedIndex && selectedIndex !== source) throw new Error('Mixed runtime stage-plan index epochs')
    selectedIndex ??= source
    if (selected && metadataSignature(selected.plan) !== metadataSignature(context.plan)) throw new Error('Conflicting selected runtime stage plans')
    selected ??= context
    for (const view of context.views) {
      if (!view.planIds?.includes(context.plan.planId) || !Array.isArray(view.structureBindings)) throw new Error('Unbound runtime stage-plan view')
      const existing = views.get(view.viewId)
      if (existing && metadataSignature(existing) !== metadataSignature(view)) throw new Error('Conflicting runtime stage-plan view identity')
      views.set(view.viewId, view)
    }
  }
  return selected ? { plan: selected.plan, views: [...views.values()] } : undefined
}

/**
 * Units of the map, top down (concept §10.1). Since 3 December 2026 every section of a view that holds a
 * regular target is a learning unit, in every subject and view format: it keeps its focus ID, carries no
 * stand-in mark, starts at its own opening (if it has one) and its board draws the order of `boardOrder.ts`.
 * A selected stage plan, the provisional stage table and the Hesse compatibility records keep their shared
 * identities. The folders of a shared stage that mean the same period in both subjects ("Klasse 7", "Halbjahr Q1")
 * are one unit as well (`sharedPeriodSections`). Step 1 makes the outermost sections below a subject root units; each further step adds the
 * sections directly inside. Subject roots and canonical clusters are never units here.
 */
export function deriveLearnerUnitMapPreview(input: LearnerUnitMapPreviewInput, requestedStep?: number): LearnerUnitMapPreview {
  const { rootGoals, goalIndexAll, visibleGoalIds, visibleChildrenByParent, landscapeSources = [], language = 'de' } = input
  const stagePlanContext = input.stagePlanContext ?? resolveLearnerStagePlanContext(goalIndexAll)
  const planBoundViewIds = new Set(stagePlanContext?.views.map(view => view.viewId) ?? [])
  const declaredUnits = new Map<string, StagePlanUnit>()
  if (stagePlanContext) {
    const unitById = new Map(stagePlanContext.plan.units.map(unit => [unit.id, unit]))
    const bindings = new Map(stagePlanContext.views.filter(view => view.planIds.includes(stagePlanContext.plan.planId))
      .flatMap(view => view.structureBindings.map(binding => [`${view.viewId}\u0000${binding.structureId}`, binding] as const)))
    for (const goal of goalIndexAll.values()) {
      const binding = bindings.get(`${viewId(goal)}\u0000${viewNodeId(goal)}`)
      const unit = binding && unitById.get(binding.planUnitId)
      if (unit) declaredUnits.set(goal.id, unit)
    }
  }
  // Sections of a Land view stand in for units in the two preview subjects only. A course
  // shows the units it declares; its sections never join the stages of the Gymnasium.
  const sectionSubjects = new Set(UNIT_MAP_PREVIEW_SUBJECT_IDS)
  const courses = declaredUnitCourseIds(landscapeSources, goalIndexAll)
  const subjects = new Set([...UNIT_MAP_PREVIEW_SUBJECT_IDS, ...courses])
  // The learning units of the view sections, read through the one projection of the unit validator. They are
  // units in any subject; a declared one (view format 1.4) also keeps its key against the shared identities.
  const materials = input.materials ?? UNIT_MAP_LEARNING_MATERIALS
  const viewUnits = viewUnitsOf(input, materials)
  const declaredViewUnit = (id: string) => viewUnits.get(id)?.declaration ? viewUnits.get(id) : undefined
  const isSection = (goal: UiGoal | undefined): goal is UiGoal => !!goal && isViewSection(goal)
    // A single-stage projection may expose its actual stage as a root. Its
    // explicit identity still belongs to the shared stage calendar; a subject
    // root or an unknown structure never gains a unit from its title or tag.
    && (!goal.tags?.includes('root') || stageByViewNodeId.has(viewNodeId(goal) ?? '') || declaredUnits.has(goal.id) || viewUnits.has(goal.id))
    && !!goal.landscapeId && (sectionSubjects.has(goal.landscapeId) || viewUnits.has(goal.id)) && !!viewNodeId(goal)
    && (!planBoundViewIds.has(viewId(goal)) || declaredUnits.has(goal.id))
  const children = (id: string) => (visibleChildrenByParent.get(id) ?? []).filter(child => visibleGoalIds.has(child))
  const depthOf = new Map<string, number>()
  const siblingSections: { parent: string; sections: string[] }[] = []
  const sectionParent = new Map<string, string>()
  const seen = new Set<string>()
  const walk = (id: string, sectionDepth: number, within?: string) => {
    if (seen.has(id)) return
    seen.add(id)
    const sections: string[] = []
    for (const child of children(id)) {
      const goal = goalIndexAll.get(child)
      const section = isSection(goal) && !depthOf.has(child)
      if (section) {
        depthOf.set(child, sectionDepth + 1)
        sections.push(child)
        if (within !== undefined) sectionParent.set(child, within)
      }
      walk(child, section ? sectionDepth + 1 : sectionDepth, section ? child : within)
    }
    if (sections.length > 1) siblingSections.push({ parent: id, sections })
  }
  for (const root of rootGoals) {
    // A selected overview can contain the subject roots. Section identity is
    // still restricted to the reviewed map subjects by isSection above.
    if (!visibleGoalIds.has(root.id)) continue
    const depth = isSection(root) ? depthOf.get(root.id) ?? 1 : 0
    if (depth) depthOf.set(root.id, depth)
    walk(root.id, depth, depth ? root.id : undefined)
  }
  const maxStep = Math.max(0, ...depthOf.values())
  const step = maxStep === 0 ? 0 : Math.min(maxStep, Math.max(1, Math.round(requestedStep ?? maxStep)))
  const hesseCompatibility = deriveReviewedHesseCompatibilityIdentities(goalIndexAll, visibleGoalIds, language)
  for (const [id] of hesseCompatibility) if (planBoundViewIds.has(viewId(goalIndexAll.get(id)!))) hesseCompatibility.delete(id)

  for (const id of viewUnits.keys()) if (declaredViewUnit(id) && !declaredUnits.has(id)) hesseCompatibility.delete(id)
  const sharedPeriods = sharedPeriodSections([...depthOf.keys()].flatMap(id => {
    const goal = goalIndexAll.get(id)!, parent = goalIndexAll.get(sectionParent.get(id) ?? '')
    const stage = parent && sectionSubjects.has(parent.landscapeId ?? '') && !planBoundViewIds.has(viewId(parent))
      ? stageByViewNodeId.get(viewNodeId(parent) ?? '') : undefined
    // Hesse keeps its own records, which also hold its durations apart.
    return !stage || hesseCompatibilityViews.has(viewId(goal)) || declaredViewUnit(id)
      || materials.some(item => isUnitMaterialSource(item, goal)) ? []
      : [{ id, stage: stage.key, subject: goal.landscapeId!, label: goal.title }]
  }))
  const keyOf = (goal: UiGoal) => {
    const declared = declaredUnits.get(goal.id)
    if (declared && stagePlanContext) return `plan:${stagePlanContext.plan.planId}:${declared.id}`
    if (declaredViewUnit(goal.id)) return `${goal.landscapeId}:${viewId(goal)}:${viewNodeId(goal)}`
    const compatibility = hesseCompatibility.get(goal.id)
    if (compatibility) return compatibility.key
    const period = sharedPeriods.get(goal.id)
    if (period) return period.key
    const nodeId = viewNodeId(goal)!
    const stage = sectionSubjects.has(goal.landscapeId ?? '') && !planBoundViewIds.has(viewId(goal)) ? stageByViewNodeId.get(nodeId) : undefined
    return stage?.key ?? `${goal.landscapeId}:${viewId(goal)}:${nodeId}`
  }
  // Identities in this precedence: a selected plan's unit, a declared view unit, the provisional stage table, the
  // Hesse compatibility records, a period shared by both subjects, then the section's own unit. A section without any regular target is no unit
  // by the rule and keeps the stand-in mark. A section that a learning material binds keeps the material's board
  // (its opening and guided study order, unchanged).
  const units = new Map<string, LearnerMapUnitIdentity>()
  const sectionUnits = new Map<string, ProjectedViewUnit>()
  for (const [id, depth] of depthOf) {
    if (depth > step) continue
    const goal = goalIndexAll.get(id)!
    const declared = declaredUnits.get(id)
    const declaredView = declared ? undefined : declaredViewUnit(id)
    // The stage table joins the two preview subjects only.
    const stage = planBoundViewIds.has(viewId(goal)) || declaredView || !sectionSubjects.has(goal.landscapeId ?? '') ? undefined
      : stageByViewNodeId.get(viewNodeId(goal)!)
    const material = materials.some(item => isUnitMaterialSource(item, goal))
    const period = declared || declaredView || stage || hesseCompatibility.has(id) ? undefined : sharedPeriods.get(id)
    const viewUnit = declared || stage || period || (!declaredView && hesseCompatibility.has(id)) || (!declaredView && material) ? undefined : viewUnits.get(id)
    if (viewUnit) sectionUnits.set(id, viewUnit)
    units.set(id, declared ? { key: keyOf(goal), label: language === 'en' ? declared.labelEn ?? declared.label : declared.label }
      : viewUnit ? { key: keyOf(goal), ...(language === 'en' && viewUnit.labelEn ? { label: viewUnit.labelEn } : {}), boardOrder: true,
        ...(viewUnit.openingGoalId !== undefined ? { openingGoalId: viewUnit.openingGoalId } : {}),
        ...(viewUnit.declaration ? {} : { presentsSingleGoalDirectly: true as const }) }
      : stage ? { key: stage.key, label: stage.label[language] }
      : period ? { key: period.key, label: (language === 'en' ? viewUnits.get(id)?.labelEn : undefined) ?? period.label }
        : hesseCompatibility.has(id) ? { key: keyOf(goal), label: hesseCompatibility.get(id)!.label, ...(material ? { materialBound: true as const } : {}) }
          : { key: keyOf(goal), ...(material ? { materialBound: true as const } : { presentationGroup: true as const }) })
  }
  // A section unit names its child units by the keys they have in this map.
  const goalIdOfUnit = new Map([...viewUnits.values()].map(unit => [`${unit.viewId}\u0000${unit.id}`, unit.goalId]))
  for (const [id, viewUnit] of sectionUnits) {
    const childUnitKeys = viewUnit.childUnitIds.flatMap(child => {
      const identity = units.get(goalIdOfUnit.get(`${viewUnit.viewId}\u0000${child}`) ?? '')
      return identity ? [identity.key] : []
    })
    if (childUnitKeys.length) units.set(id, { ...units.get(id)!, childUnitKeys })
  }
  const keys = new Set([...units.values()].map(identity => identity.key))
  const after: LearnerMapUnitOrder[] = []
  if (stagePlanContext) {
    for (const unit of stagePlanContext.plan.units) for (const previous of unit.after) {
      const key = `plan:${stagePlanContext.plan.planId}:${unit.id}`, before = `plan:${stagePlanContext.plan.planId}:${previous}`
      if (keys.has(key) && keys.has(before)) after.push({ unit: key, after: before })
    }
  }
  // Unbound views retain their compatibility preview. Their identities and
  // sibling order cannot claim membership in an activated subject contribution.
  for (let index = 1; index < STAGE_ORDER.length; index++) {
    if (keys.has(STAGE_ORDER[index]) && keys.has(STAGE_ORDER[index - 1])) after.push({ unit: STAGE_ORDER[index], after: STAGE_ORDER[index - 1] })
  }
  const compatibilityCalendars = new Map<string, Map<string, ReviewedHesseCompatibilityIdentity>>()
  for (const [id, identity] of hesseCompatibility) {
    if (!units.has(id)) continue
    const calendar = compatibilityCalendars.get(identity.calendar) ?? new Map<string, ReviewedHesseCompatibilityIdentity>()
    calendar.set(identity.key, identity)
    compatibilityCalendars.set(identity.calendar, calendar)
  }
  // Calendar adjacency follows the union across subjects. Physics 8 -> 10 must
  // not shortcut a visible Mathematics year 9, nor can partial E/Q sibling
  // lists remove the known order of another subject's intervening phase.
  for (const calendar of compatibilityCalendars.values()) {
    const ordered = [...calendar.values()].sort((left, right) => left.position - right.position)
    for (let index = 1; index < ordered.length; index++) after.push({ unit: ordered[index].key, after: ordered[index - 1].key })
  }
  for (const { parent, sections } of siblingSections) {
    const parentGoal = goalIndexAll.get(parent)!
    const unboundSections = sections.filter(id => units.has(id) && !planBoundViewIds.has(viewId(goalIndexAll.get(id)!)))
    // A source declaration is the complete partial planning order for this
    // parent. Missing pairs impose no order; actual requires remain visible
    // through the independent map projection. Bound plans always take priority.
    // Its explicit pairs hold between declared units and stand-ins alike; among declared
    // siblings they equal the projection's `after` (the same childOrder, projected).
    if (!planBoundViewIds.has(viewId(parentGoal)) && parentGoal.extendedData?.compositionChildOrder !== undefined) {
      const children = unboundSections.map(id => goalIndexAll.get(id)!)
      for (const { source, target } of compositionSiblingOrder(parentGoal, children)) {
        const unit = units.get(target)!.key, before = units.get(source)!.key
        if (unit !== before) after.push({ unit, after: before })
      }
      continue
    }
    // Without a childOrder neighbouring sections keep the legacy display chain where their parent's board draws no
    // modelled order (the subject root, a shared stage or calendar identity, a board with a cycle); a declared unit
    // gains no order from it.
    const board = units.get(parent)?.boardOrder ? units.get(parent)!.key : undefined
    for (let index = 1; index < unboundSections.length; index++) {
      const previous = unboundSections[index - 1], current = unboundSections[index]
      if (declaredViewUnit(previous) || declaredViewUnit(current)) continue
      const left = hesseCompatibility.get(previous), right = hesseCompatibility.get(current)
      if (left && right && left.calendar === right.calendar) continue
      const before = units.get(previous)!.key, unit = units.get(current)!.key
      if (unit !== before) after.push({ unit, after: before, ...(board !== undefined ? { legacyOn: board } : {}) })
    }
  }

  // Declared learning units (contract 1.2 `own` placements) where the data carries them, with
  // their parent unit (`parentUnitId`), their place among their siblings (`order`) and the sibling
  // units they come after (`after`), which the map draws as declared order.
  const memberUnits: LearnerMapMemberUnit[] = []
  for (const source of landscapeSources) {
    const meta = source.meta
    if (!meta?.landscapeId || !subjects.has(meta.landscapeId)) continue
    const learningUnits = (meta.programUnits ?? []).filter(unit => unit.kind === 'learningUnit')
    const unitIds = new Set(learningUnits.map(unit => unit.id))
    const keyOf = (id: string) => `learning-unit:${meta.landscapeId}:${id}`
    const ownGoals = new Map(learningUnits.map(unit => [unit.id, (meta.goalPlacements ?? [])
      .filter(placement => placement.unitId === unit.id && placement.relation === 'own').map(placement => placement.goalId)]))
    // A unit appears when its total scope holds a goal; a parent without goals of its own still holds its children.
    const hierarchy = deriveLearningUnitHierarchy(learningUnits.map(unit => ({ key: unit.id, parentKey: unit.parentUnitId,
      goalIds: ownGoals.get(unit.id)! })))
    for (const unit of learningUnits) {
      if (!hierarchy.scopeGoalIds(unit.id).length) continue
      // The declared parent passes on unchanged, so that the projection reports a cycle or a self-parent.
      const parent = unit.parentUnitId !== undefined && unitIds.has(unit.parentUnitId) ? unit.parentUnitId : undefined
      const question = language === 'en' ? unit.promiseEn ?? unit.promise : unit.promise
      memberUnits.push({ key: keyOf(unit.id),
        label: language === 'en' ? unit.labelEn ?? unit.label : unit.label, goalIds: ownGoals.get(unit.id)!,
        ...(question ? { question } : {}),
        withAssessments: (unit.coverageReviews?.length ?? 0) > 0,
        ...(parent !== undefined ? { parentKey: keyOf(parent) } : {}), ...(typeof unit.order === 'number' ? { order: unit.order } : {}),
        // The board of a course unit draws its modelled order; a unit of a partial unit layer keeps the present arrows.
        ...(courses.has(meta.landscapeId) ? { boardOrder: true } : {}) })
      // The projection checks the pairs again and reports what it cannot apply.
      for (const previous of Array.isArray(unit.after) ? unit.after : []) {
        if (typeof previous === 'string' && unitIds.has(previous) && hierarchy.scopeGoalIds(previous).length) {
          after.push({ unit: keyOf(unit.id), after: keyOf(previous) })
        }
      }
    }
  }
  // Two subjects that share their periods declare the same step twice.
  const steps = new Set<string>()
  const distinct = after.filter(order => {
    const step = JSON.stringify([order.unit, order.after, order.legacyOn])
    return !steps.has(step) && !!steps.add(step)
  })
  return { maxStep, step, units, after: distinct, memberUnits }
}

/**
 * The learning units of the view sections in the learner's tree (every section with a regular target), by the
 * goal ID of their node, from the projection the unit validator reads. A preparation placed in the tree is no
 * target; a learning material binds the opening of its section.
 */
function viewUnitsOf(input: Pick<LearnerUnitMapPreviewInput, 'goalIndexAll' | 'visibleGoalIds' | 'visibleChildrenByParent' | 'rootGoals'>,
  materials: readonly MapPracticeMaterial[]): Map<string, ProjectedViewUnit> {
  const units = new Map<string, ProjectedViewUnit>()
  const viewIds = new Set<string>()
  for (const goal of input.goalIndexAll.values()) {
    if (isViewSection(goal) && viewId(goal) && input.visibleGoalIds.has(goal.id)) viewIds.add(viewId(goal))
  }
  if (!viewIds.size) return units
  const childrenOf = (id: string) => (input.visibleChildrenByParent.get(id) ?? []).filter(child => input.visibleGoalIds.has(child))
  for (const view of [...viewIds].sort()) {
    const projection = projectViewLearningUnits({ goals: input.goalIndexAll, childrenOf, roots: input.rootGoals.map(goal => goal.id),
      isOrientation: isOrientationGoal, viewId: view,
      isTarget: goal => !goal.preparationSource && !goal.personalCurriculumProjection?.presentationOnly,
      materialOpening: goal => materials.find(material => isUnitMaterialSource(material, goal))?.unit.orientationGoalId })
    for (const unit of projection.units) units.set(unit.goalId, unit)
  }
  return units
}

export type LearnerUnitMapViewInput = LearnerUnitMapPreviewInput & {
  canonicalGoalIndexAll: ReadonlyMap<string, UiGoal>
  useRawGoalTitles?: boolean
}

/** Unchanged topology keeps the fixture object, and with it node DOM, camera state and ELK layouts. */
export function createLearnerUnitMapCache() {
  let previous: { signature: string; canonical: ReadonlyMap<string, UiGoal>; sources: unknown
    byStep: Map<number, { fixture: LearnerUnitMapFixture; maxStep: number; step: number }> } | undefined
  return (input: LearnerUnitMapViewInput, requestedStep: number | null) => {
    const context = input.stagePlanContext ?? resolveLearnerStagePlanContext(input.goalIndexAll)
    const signature = JSON.stringify([learnerMapProjectionSignature(input), input.language, context, [...input.visibleGoalIds].map(id => {
      const goal = input.goalIndexAll.get(id)
      return [goal?.landscapeId, goal?.extendedData?.syntheticStructureKind, goal?.extendedData?.compositionViewId,
        goal?.extendedData?.compositionNodeId, goal?.extendedData?.compositionChildOrder,
        goal?.extendedData?.compositionChildOrderChildIds, goal?.personalCurriculumProjection?.presentationOnly, goal?.preparationSource, goal?.childNavigationSources && [...goal.childNavigationSources]]
    })])
    if (previous?.signature !== signature || previous.canonical !== input.canonicalGoalIndexAll || previous.sources !== input.landscapeSources) {
      previous = { signature, canonical: input.canonicalGoalIndexAll, sources: input.landscapeSources, byStep: new Map() }
    }
    const preview = deriveLearnerUnitMapPreview(input, requestedStep ?? undefined)
    const cached = previous.byStep.get(preview.step)
    if (cached) return cached
    const fixture = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
    const result = { fixture, maxStep: preview.maxStep, step: preview.step }
    previous.byStep.set(preview.step, result)
    return result
  }
}
