import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  collectCompositionProjectionRoleGoalIds,
  compileCompositionView,
  normalizeCompositionView,
  type CompiledCompositionPreviewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import { normalizeCanonicalLandscape } from '../src/utils/authoring/canonicalAuthoring'
import { projectOutLearningUnits, sha256WithoutLearningUnitLayer } from './learningUnitLayerProjection'
import { goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import {
  replayMathCoursePrerequisites, replayMathDurationStagePlacements,
  type MathCoursePrerequisiteDelta, type MathDurationStagePlacementPolicy,
} from './mathDurationStagePlacementPolicy'

type DurationModel = 'G8' | 'G9'

type CompositionNode =
  | {
      kind: 'structure'
      id: string
      label: string
      children: CompositionNode[]
    }
  | {
      kind: 'canonicalSubtree'
      goalId: string
      displayLabel?: string
      projectionRole?: 'target' | 'prerequisiteOnly'
    }
  | {
      kind: 'goalEntry'
      goalId: string
      displayLabel?: string
      projectionRole?: 'target' | 'prerequisiteOnly'
    }
  | {
      kind: 'landscapeEntry'
      landscapeId: string
      displayLabel?: string
    }

interface CompositionView {
  viewId: string
  landscapeId: string
  scope: Record<string, string>
  rootNodes: CompositionNode[]
  [key: string]: unknown
}

interface ReviewedGoalText {
  description: string
  descriptionEn: string
  imageAltText: string
}

interface LearningGoal {
  id?: string
  type?: string
  weight?: number
  description?: string
  descriptionEn?: string
  resourceLinks?: Array<{ url?: string; altText?: string }>
  title?: string
  titleEn?: string
  contains?: string[]
  requires?: string[]
  nodeKind?: string
  examData?: { coveredGoalIds?: string[]; [key: string]: unknown }
  extendedData?: {
    applicabilityFromRequires?: boolean
    applicabilityProjection?: string
    applicabilityMappingInheritance?: string
  }
  tags?: string[]
  phase?: string
  dimensionTags?: {
    phase?: string
    topicCode?: string
  }
  applicability?: {
    jurisdiction?: string[]
  }
}

interface SourceGoal {
  id?: string
  tags?: string[]
}

interface MappingEntry {
  legacyGoalId?: string
  canonicalGoalId?: string
}

interface SemanticKindDecision {
  goalId?: string
  semanticKind?: string
  decisionStatus?: string
}

interface SplitLayoutPlacement {
  parentStructureId: string
  splitCode: string
  oldClusterGoalId: string
  renderKind: 'canonicalSubtree' | 'structure'
  removeAtomicGoalIds: string[]
  preservedReusedGoalIds?: string[]
  replacementNode: CompositionNode
}

interface SplitLayoutTemplate {
  fileName: string
  viewId: string
  fileSha256: string
  placementCount: number
  excludedGoalIds?: string[]
  prerequisiteOnlyGoalIds?: string[]
  prerequisiteOnlyOverrideGoalIds?: string[]
  additionalTargetGoalIds?: string[]
  primaryYearOverrides?: Record<string, string>
  placements: SplitLayoutPlacement[]
}

interface SplitLayoutPlan {
  schemaVersion: number
  status: string
  inputs: {
    canonical: {
      path: string
      sha256: string
    }
    additiveAdjudications?: Array<{
      path: string
      fileSha256: string
      adjudicationDigest: string
    }>
    sourceScopeDecisions?: Array<{ path: string; sha256: string }>
  }
  counts: {
    sek1TemplateCount: number
    splitPlacementCount: number
    crossStageOutputCount: number
    totalOutputCount: number
  }
  sek1Templates: SplitLayoutTemplate[]
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '../..')
const shouldWrite = process.argv.includes('--write')
const shouldCheck = process.argv.includes('--check')
const durationModels: DurationModel[] = ['G8', 'G9']
const yearLabelsByDuration: Record<DurationModel, string[]> = {
  G8: ['5', '6', '7', '8', '9'],
  G9: ['5', '6', '7', '8', '9', '10'],
}

const canonicalMathPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
)
const sourceExtractionPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/input/HE/lower-secondary/source-extraction/DE_HE_MATHEMATIK_SEKI_KC_G8_G9.source-extraction.json',
)
const mappingPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/mapping/DE-HE/lower-secondary/hessen_math_lower_secondary_source_extraction_to_canonical_math.review.json',
)
const rpSourceExtractionPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/input/RP/lower-secondary/source-extraction/DE_RP_MATHEMATIK_SEKI_RAHMENLEHRPLAN_2007.source-extraction.json',
)
const rpMappingPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/mapping/DE-RP/lower-secondary/rp_math_lower_secondary_source_extraction_to_canonical_math.review.json',
)
const shSourceJsonPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/input/SH/lower-secondary/source-json/DE_SHL_S_GYM_1_MATHEMATIK.de.json.snapshot',
)
const shMappingPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/mapping/DE-SH/lower-secondary/sh_math_lower_secondary_to_canonical_math.json',
)
const outputDirectoryIndex = process.argv.indexOf('--output-dir')
if (outputDirectoryIndex >= 0 && !process.argv[outputDirectoryIndex + 1]) {
  throw new Error('--output-dir requires a directory')
}
const compositionViewDir = outputDirectoryIndex >= 0
  ? resolve(process.argv[outputDirectoryIndex + 1])
  : resolve(repoRoot, 'curricula/DE/Gymnasium/composition-views/mathematik')
const splitLayoutPlanPath = resolve(
  scriptDir,
  'config/math-duration-split-spanning-tree-policy.json',
)
const semanticKindLedgerPath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json',
)

const CANONICAL_MATH_LANDSCAPE_ID = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const SEK1_MOTIVATION_GOAL_ID = '65365dce-f33f-49d8-9516-42f75883aa86'
const SEK1_MEMORY_GOAL_ID = '4eefbd04-9e49-41ea-a087-9ad6ac71ec5a'
const J6_REFLECTIONS_CLUSTER_ID = '1335dff9-db1e-5dd6-aa55-3938b6d3b0ec'
const J6_NETS_GOAL_ID = 'f52e9d72-4995-5c80-91d2-7761ea0cbec0'
const J6_OBLIQUE_VIEW_GOAL_ID = '6bb52f96-6320-5a34-afb0-db9b471dd4ac'
const RIGHT_PRISM_CLUSTER_GOAL_ID = '59d5a330-61be-4590-ab46-cf7cefecd144'
const SEK1_EXTERNAL_PREREQUISITE_GOAL_IDS = [
  '85eda551-cfc1-52c6-a252-4c7394c1f7e6',
  '22842d80-de9d-5dad-9819-6ae6e9ca61be',
  '9b339361-7719-573d-a913-432246c502ee',
  '34dc8c9b-f61b-50ca-8daa-0d46277c7b32',
]
// The Q4 Caterer assessment was mapped to a lower-secondary process source, but
// it is a phase-local upper-secondary exam, not a Sek-I learner target.
const Q4_CATERER_ASSESSMENT_GOAL_ID = '3095e125-fbb7-51c6-bf12-ffbb1735b9b7'
const SEK1_EXAM_FOLDER_IDS_BY_YEAR: Record<string, string> = {
  '5': '81c8da58-9258-488e-9ab8-48500ab31652',
  '6': '7a2a5706-aff4-4fd0-b092-1779d6ecbc1f',
  '7': '811d6d09-130e-47b2-aba8-a5c401fe3251',
  '8': '5fb3ee61-059c-47f4-8c6f-7285d7982a41',
  '9': 'f6c9c2b8-3dbd-4839-972f-c60f33c44b63',
  '10': 'cb20dd6b-c4ff-4a1b-9636-3b3d6ea86aa8',
}

const GENERATED_VIEW_PATHS = [
  'de-he-seki-g8.view.json',
  'de-he-seki-g9.view.json',
  'de-he-gk-g8.view.json',
  'de-he-gk-g9.view.json',
  'de-he-lk-g8.view.json',
  'de-he-lk-g9.view.json',
  'de-rp-seki-g8.view.json',
  'de-rp-seki-g9.view.json',
  'de-rp-gk-g8.view.json',
  'de-rp-gk-g9.view.json',
  'de-rp-lk-g8.view.json',
  'de-rp-lk-g9.view.json',
  'de-sh-seki-g8.view.json',
  'de-sh-seki-g9.view.json',
  'de-sh-gk-g8.view.json',
  'de-sh-gk-g9.view.json',
  'de-sh-lk-g8.view.json',
  'de-sh-lk-g9.view.json',
]

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T

const normalizeDurationModel = (value?: string): DurationModel | null => {
  const normalized = value?.trim().toUpperCase()
  return normalized === 'G8' || normalized === 'G9' ? normalized : null
}

const extractTagValue = (tags: string[] | undefined, prefix: string): string | null => {
  const tag = tags?.find((entry) => entry.startsWith(prefix))
  return tag ? tag.slice(prefix.length) : null
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const compareGoalIdsByTitle = (
  left: string,
  right: string,
  goalById: Map<string, LearningGoal>,
) => {
    const leftTitle = goalById.get(left)?.title ?? ''
    const rightTitle = goalById.get(right)?.title ?? ''
    const titleCompare = leftTitle.localeCompare(rightTitle, 'de', { numeric: true, sensitivity: 'base' })
    return titleCompare || left.localeCompare(right)
  }

const sortGoalIdsByTitle = (goalIds: Iterable<string>, goalById: Map<string, LearningGoal>) =>
  Array.from(goalIds).sort((left, right) => compareGoalIdsByTitle(left, right, goalById))

const collectReferencedGoalIds = (node: CompositionNode, target: Set<string>) => {
  if (node.kind === 'canonicalSubtree' || node.kind === 'goalEntry') {
    target.add(node.goalId)
    return
  }
  if (node.kind === 'structure') {
    node.children.forEach((child) => collectReferencedGoalIds(child, target))
  }
}

const collectGoalEntriesFromStructure = (rootNodes: CompositionNode[], structureId: string) => {
  const entries: string[] = []
  const visit = (node: CompositionNode): boolean => {
    if (node.kind !== 'structure') return false
    if (node.id === structureId) {
      const collect = (child: CompositionNode) => {
        if (child.kind === 'goalEntry') {
          entries.push(child.goalId)
          return
        }
        if (child.kind === 'canonicalSubtree') {
          collectAtomicDescendantIds(child.goalId).forEach((goalId) => entries.push(goalId))
          return
        }
        if (child.kind === 'structure') {
          child.children.forEach(collect)
        }
      }
      node.children.forEach(collect)
      return true
    }
    return node.children.some(visit)
  }
  rootNodes.some(visit)
  return entries
}

const collectExpandedReferencedGoalIds = (nodes: CompositionNode[]) => {
  const referencedGoalIds = new Set<string>()
  nodes.forEach((node) => collectReferencedGoalIds(node, referencedGoalIds))

  const expanded = new Set<string>()
  referencedGoalIds.forEach((goalId) => {
    expanded.add(goalId)
    collectAtomicDescendantIds(goalId).forEach((atomicGoalId) => expanded.add(atomicGoalId))
  })
  return expanded
}

const removeStructureById = (nodes: CompositionNode[], structureId: string): CompositionNode[] =>
  nodes.flatMap<CompositionNode>((node) => {
    if (node.kind !== 'structure') return [node]
    if (node.id === structureId) return []
    const children = removeStructureById(node.children, structureId)
    if (children.length === 0) return []
    return [
      {
        ...node,
        children,
      },
    ]
  })

const replaceStructureById = (
  nodes: CompositionNode[],
  structureId: string,
  replacement: CompositionNode,
): { nodes: CompositionNode[]; replaced: boolean } => {
  let replaced = false
  const nextNodes = nodes.map((node) => {
    if (node.kind !== 'structure') return node
    if (node.id === structureId) {
      replaced = true
      return replacement
    }
    const childResult = replaceStructureById(node.children, structureId, replacement)
    if (childResult.replaced) {
      replaced = true
      return {
        ...node,
        children: childResult.nodes,
      }
    }
    return node
  })
  return { nodes: nextNodes, replaced }
}

const relabelStructureById = (
  nodes: CompositionNode[],
  structureId: string,
  label: string,
): CompositionNode[] => nodes.map((node) => {
  if (node.kind !== 'structure') return node
  return {
    ...node,
    ...(node.id === structureId ? { label } : {}),
    children: relabelStructureById(node.children, structureId, label),
  }
})

// The layout is about goals and calendar placements; learning units are an orthogonal
// placement layer and are projected out before generation and before the input pin. The
// English editions of the goal images are read out as well (lib/goalsBeforeEnglishImages.ts).
const canonicalMathBytes = readFileSync(canonicalMathPath)
const canonicalMathWithPlanarVectors = goalsBeforeEnglishImages(projectOutLearningUnits(JSON.parse(canonicalMathBytes.toString('utf8')) as {
  goals?: LearningGoal[]
  goalPlacements?: Array<{
    goalId: string
    unitId: string
    relation: string
    context?: Record<string, string>
  }>
}))
const planarVectorPath = resolve(scriptDir, 'config/math-planar-vector-placements.json')
const planarVectorIds = new Set(existsSync(planarVectorPath)
  ? readJson<{ managedGoalIds: string[] }>(planarVectorPath).managedGoalIds : [])
const courseDelta = readJson<MathCoursePrerequisiteDelta>(
  resolve(scriptDir, 'config/math-course-prerequisite-replay-20261217.json'),
)
const canonicalMath = replayMathCoursePrerequisites(canonicalMathWithPlanarVectors, courseDelta)
// The split-layout and stage-placement decisions replay the exact predecessor
// graph. Replay the reviewed amendments only on this working copy. The final
// normalizer and compiler still consume the live catalog and its requirements.
const hesseRequiresReview = readJson<{
  oldSha256WithoutLearningUnitLayer: string
  newSha256WithoutLearningUnitLayer: string
  changes: Array<{ id: string; oldRequires: string[]; newRequires: string[] }>
  derivedApplicabilityChanges: Array<{ goalId: string; before: string[]; after: string[] }>
  reviewedTextChange: { goalId: string; resourceUrl: string; before: ReviewedGoalText; after: ReviewedGoalText }
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/hessen-mathematik-seki-kanten-h2-20261204/requires-changes.actual.json',
))
const toolSettingsReview = readJson<{
  goalId: string
  currentCatalogSha256WithoutLearningUnits: string
  previous: Required<Pick<LearningGoal, 'description' | 'descriptionEn' | 'resourceLinks' | 'requires'>>
  current: Required<Pick<LearningGoal, 'description' | 'descriptionEn' | 'resourceLinks' | 'requires'>>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/hessen-mathematik-werkzeugeinstellungen-h3-20261204/catalog-change.actual.json',
))
const predecessorGoals = new Map(canonicalMath.goals?.map(goal => [goal.id, goal] as const))
const accessReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  changes: Array<{ id: string; oldRequires: string[]; newRequires: string[] }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/hessen-mathematik-zugaenge-h5-20261204/catalog-change.actual.json',
))
const solidPropertiesReview = readJson<{
  goalId: string
  currentCatalogSha256WithoutLearningUnits: string
  previous: Required<Pick<LearningGoal, 'description' | 'descriptionEn' | 'resourceLinks'>>
  current: Required<Pick<LearningGoal, 'description' | 'descriptionEn' | 'resourceLinks'>>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/phase2-bildbefunde-h6-20261204/mathematik-katalogaenderung.actual.json',
))
// MA (7 December 2026): the 27 Hessian Abitur proposal tasks require what they examine and credit
// what a pass proves; only their requires and examData.coveredGoalIds changed.
const abiturPrerequisitesReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  changes: Array<{
    goalId: string
    previous: { requires: string[]; coveredGoalIds: string[] | null }
    current: { requires: string[]; coveredGoalIds: string[] | null }
  }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/mathematics-he-abitur-prerequisites-2026-12-07/mathematik-katalogaenderung.actual.json',
))
// Case 9 (8 December 2026): the Leistungskurs goal 36e0de23 is no longer a direct prerequisite of 79c4cd21 and
// baf7276f (79c4cd21 requires 68d4faef, baf7276f effe43eb instead), and the exam task 2f8a3a90 requires it in
// place of 68d4faef; the text and image alternative text of 79c4cd21 were sharpened.
type NormalFormReviewedFields = Partial<Pick<LearningGoal, 'requires' | 'description' | 'descriptionEn' | 'resourceLinks'>>
const normalFormReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  changes: Array<{ goalId: string; previous: NormalFormReviewedFields; current: NormalFormReviewedFields }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/mathematics-normal-form-case-9-2026-12-08/mathematik-katalogaenderung.actual.json',
))
// LK B1 (9 December 2026): the Leistungskurs Abitur proposal task 68a262fc requires again the two goals it examines
// completely (164921f6, e9114fc2) and credits five goals, as before rule R7 of package MA; only its requires and
// examData.coveredGoalIds changed.
const lkB1EdgesReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  changes: Array<{
    goalId: string
    previous: { requires: string[]; coveredGoalIds: string[] | null }
    current: { requires: string[]; coveredGoalIds: string[] | null }
  }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/mathematics-lk-b1-edges-2026-12-09/mathematik-katalogaenderung.actual.json',
))
// Issue #437 (9 December 2026), variant A4: 13 tasks no longer require and credit 18 goals that none of their
// parts examines, and no replacement edge is added; 61 such edges stay until their goals have tasks of their own,
// the views a reviewed repair or stored plans a decision. Only requires and examData.coveredGoalIds changed. Its
// predecessor is the catalog with LK B1.
const taskEdgesReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  changes: Array<{
    goalId: string
    previous: { requires: string[]; coveredGoalIds: string[] | null }
    current: { requires: string[]; coveredGoalIds: string[] | null }
  }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/mathematics-task-edges-437-2026-12-09/mathematik-katalogaenderung.actual.json',
))
// Extremum package 1 (9 December 2026): the new goal d2b8f4e7 (local maximum and minimum points with the second
// derivative), which requires 350fc8b1, and its own exam 65cfab82 stand in cluster 38234acf; d5feba00 requires
// d2b8f4e7 beside b3604df4 and has a new image, and b3604df4 and 7feaaebd are unchanged. Replay removes the two goals
// and restores the fields (the contains of 38234acf, the requires and resourceLinks of d5feba00). Its predecessor is
// the catalog with #437.
type ExtremumReviewedFields = Partial<Pick<LearningGoal,
  'requires' | 'contains' | 'resourceLinks' | 'titleEn' | 'description' | 'descriptionEn'>>
const extremumReview = readJson<{
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  addedGoals: Array<{ goalId: string }>
  changes: Array<{ goalId: string; previous: ExtremumReviewedFields; current: ExtremumReviewedFields }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-extremum-second-derivative-20261209-v1/mathematik-katalogaenderung.actual.json',
))
// The three reviewed image replacements change only the primary resources of these goals.
// Restore the earlier resources on the replay copy before checking the extremum package.
const feedbackImageReview = readJson<{
  catalogSha256WithoutLearningUnits: string
  images: Array<{ goalId: string; previousResourceLinks: LearningGoal['resourceLinks'] }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/goal-visualization-review/math-analysis-illustrations-feedback-20261210/catalog-change.json',
))
// The derivative function can be explained from tangent slopes. Restore
// the previous description and prerequisite before replaying the image review.
const derivativeReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  goalId: string
  previousRequires: string[]
  currentRequires: string[]
  previousText: Pick<LearningGoal, 'description' | 'descriptionEn'>
  currentText: Pick<LearningGoal, 'description' | 'descriptionEn'>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261211-v1/math/mathematik-katalogaenderung.actual.json',
))
const replayMathDigest = () => createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
// The cup problem neither requires nor assesses the two stock goals.
// Restore their former positions on the replay copy only. The existing
// cistern digest below checks every byte of the recovered predecessor.
const cup = predecessorGoals.get('6420e4be-fcb1-537a-8367-206431e5b14e')
const stockGoals = ['ece68088-71a8-466b-874c-09e6baac19fc', '23c8b5f9-ab35-4071-a3d4-b76a669a0995']
if (!Array.isArray(cup?.requires) || !Array.isArray(cup.examData?.coveredGoalIds)
  || cup.title !== 'Das Fassungsvermögen eines Trinkbechers bestimmen'
  || cup.description !== 'Die lernende Person kann aus dem Innenprofil eines Bechers sein Volumen und die mittlere Querschnittsfläche berechnen, den Integralansatz begründen und prüfen, ob eine vorgegebene Getränkemenge hineinpasst.'
  || canonicalMathBytes.toString('utf8') !== `${JSON.stringify(JSON.parse(canonicalMathBytes.toString('utf8')), null, 2)}\n`) {
  throw new Error('Invalid Mathematics cup assessment or catalog serialization')
}
// Replay the same calendar decisions as before path A. Restore only reviewed
// edits to existing goals on this working copy. Compilation uses the live graph.
const pathAReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  addedGoalIds: string[]
  changes: Array<{ goalId: string; previous: Partial<Pick<LearningGoal, 'contains' | 'requires' | 'description' | 'descriptionEn' | 'applicability'>> }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-path-a-v1/math-view-catalog-delta.actual.json',
))
const addedClosings = new Set(pathAReview.addedGoalIds)
if (!canonicalMath.goals || replayMathDigest() !== pathAReview.currentCatalogSha256WithoutLearningUnits
  || addedClosings.size !== 10 || addedClosings.size !== pathAReview.addedGoalIds.length
  || pathAReview.addedGoalIds.some(id => predecessorGoals.get(id)?.nodeKind !== 'exam')) {
  throw new Error('Unreviewed Mathematics path A catalog or closing tasks')
}
canonicalMath.goals = canonicalMath.goals.filter(goal => !goal.id || !addedClosings.has(goal.id))
for (const id of addedClosings) predecessorGoals.delete(id)
for (const { goalId, previous } of pathAReview.changes) {
  const goal = predecessorGoals.get(goalId)
  if (!goal || Object.keys(previous).some(k => !['contains', 'requires', 'description', 'descriptionEn'].includes(k)
    && !(k === 'applicability' && goalId === 'c420e0be-1e74-4050-834c-d8da7f41095a'))) {
    throw new Error('Unexpected Mathematics path A amendment: ' + goalId)
  }
  Object.assign(goal, previous)
}
if (replayMathDigest() !== pathAReview.previousCatalogSha256WithoutLearningUnits) {
  throw new Error('Mathematics path A does not restore the previous calendar input')
}
// Keep the verified graph before the older calendar repairs mutate the replay copy.
const beforePathA = structuredClone(canonicalMath)
// Recover the mixed-task layout on the replay copy. Keep the two new
// assessment identities in the live catalog used for the final compilation.
const mixedTask = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
const splitTasks = ['95445a98-d6c5-53e5-b4d9-b11e8a0ea962', '29a3514b-f2fa-577f-8888-f0bd6f408194']
const archivedTask = predecessorGoals.get(mixedTask)
const sharedApplicability = predecessorGoals.get(splitTasks[0])?.applicability
const complexExercises = predecessorGoals.get('57f07e66-800c-5f7e-99ab-11dd6e520eb1')
const retainedExercises = predecessorGoals.get('72c22362-17b9-5b6a-804e-286819e380ef')
const complexMatrix = predecessorGoals.get('eda8580e-1f10-5dbd-9aaf-92367f40a6bd')
const matrixPrerequisites = ['9a0987cd-1e6e-5c09-a602-9fda43b8f655', '8dc2c87a-cfc6-5f15-89e5-634107f5c9c7']
const taskIndex = complexExercises?.contains?.indexOf(splitTasks[0]) ?? -1
if (!canonicalMath.goals || splitTasks.some(id => canonicalMath.goals?.filter(goal => goal.id === id).length !== 1)
  || !sharedApplicability?.jurisdiction || !archivedTask || archivedTask.applicability
  || archivedTask.extendedData?.applicabilityProjection !== 'excluded'
  || archivedTask.extendedData.applicabilityMappingInheritance !== 'boundary'
  || Object.keys(archivedTask.extendedData).length !== 2
  || !complexExercises?.contains || complexExercises.weight !== 16 || taskIndex < 0
  || complexExercises.contains[taskIndex + 1] !== splitTasks[1]
  || retainedExercises?.contains?.at(-1) !== mixedTask || !complexMatrix?.requires
  || JSON.stringify(complexMatrix.requires) !== JSON.stringify(matrixPrerequisites)) {
  throw new Error('Changed Mathematics complex-number assessment split')
}
complexExercises.contains.splice(taskIndex, 2, mixedTask)
complexExercises.weight -= 1
retainedExercises.contains.pop()
complexMatrix.requires[0] = '4f64f771-20ba-581a-86ba-bcdb1759e4d2'
const matrixReplay = readJson<{
  currentSha256: string
  previous: Pick<LearningGoal, 'description' | 'descriptionEn' | 'resourceLinks'>
}>(resolve(repoRoot, 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261214-complex-v1/matrix-replay.json'))
const matrixTeaching = [complexMatrix.description, complexMatrix.descriptionEn, complexMatrix.resourceLinks]
if (createHash('sha256').update(JSON.stringify(matrixTeaching)).digest('hex') !== matrixReplay.currentSha256) {
  throw new Error('Unreviewed change to Mathematics matrix explanation or image')
}
Object.assign(complexMatrix, matrixReplay.previous)
// The predecessor digest also binds the field order. The shared assessment
// inherited the original jurisdiction list, now absent from the archived goal.
const earlierTask = Object.fromEntries(Object.entries(archivedTask).map(([field, value]) =>
  field === 'extendedData' ? ['applicability', structuredClone(sharedApplicability)] : [field, value])) as LearningGoal
predecessorGoals.set(mixedTask, earlierTask)
canonicalMath.goals = canonicalMath.goals.filter(goal => !splitTasks.includes(goal.id ?? ''))
  .map(goal => goal.id === mixedTask ? earlierTask : goal)
for (const id of splitTasks) predecessorGoals.delete(id)
// Hamburg, S1/S2: the function mean and its exercise are offered at
// both levels. Only undo this addition on the layout replay copy. The
// previous digest still verifies every other goal and placement below.
const hamburgMean = 'c1c80b80-733f-599d-a2fc-f4dc50eabde2'
const hamburgMeanPlacement = canonicalMath.goalPlacements?.findIndex(p =>
  p.goalId === hamburgMean && p.unitId === 'de-gym-math-sek2' && p.relation === 'primary'
  && JSON.stringify(p.context) === JSON.stringify({ schoolForm: 'Gymnasium', jurisdiction: 'DE-HH', stage: 'SekII' }))
if (hamburgMeanPlacement === undefined || hamburgMeanPlacement < 0) throw new Error('Missing Hamburg function mean placement')
canonicalMath.goalPlacements!.splice(hamburgMeanPlacement, 1)
for (const id of [hamburgMean, '0f18f4e2-efd9-58b8-9b7e-f26aa2fbf43b']) {
  const regions = predecessorGoals.get(id)?.applicability?.jurisdiction
  if (regions?.[3] !== 'DE-HH') throw new Error('Missing Hamburg function mean or exercise')
  regions.splice(3, 1)
}
cup.title = 'Integralmodelle in Sachkontexten anwenden'
cup.description = 'Die lernende Person kann eine Q1-Klausuraufgabe zu Mittelwerten, Beständen, Rotationskörpern oder parametrischen Integraltermen selbstständig bearbeiten und den Kontext korrekt deuten.'
for (const ids of [cup.requires, cup.examData.coveredGoalIds]) {
  const productSums = ids.indexOf('269675a9-13cd-4a3a-ab75-63794f5c9710')
  if (productSums < 0 || stockGoals.some(id => ids.includes(id))) {
    throw new Error('Changed Mathematics cup assessment prerequisites or coverage')
  }
  ids.splice(productSums + 1, 0, ...stockGoals)
}
// Replay the old layouts without the new stock assessment. Its only parent
// gained one child and one unit of weight. Check both versions before continuing.
const cistern = '9cad015d-6dad-5658-bf0e-84529d49dab4'
const cisternParent = 'c25158fc-4860-59b2-8ef0-dca355f3a8b1'
const cisternReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  addedGoalIds: string[]
  changes: Array<{ goalId: string; previous: { weight: number; contains: string[] } }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-cistern-v1/view-catalog-delta.actual.json',
))
const cisternChange = cisternReview.changes[0]
const stockAssessments = predecessorGoals.get(cisternParent)
if (replayMathDigest() !== cisternReview.currentCatalogSha256WithoutLearningUnits
  || cisternReview.addedGoalIds.join(',') !== cistern
  || canonicalMath.goals?.filter(goal => goal.id === cistern).length !== 1
  || !stockAssessments || cisternReview.changes.length !== 1
  || cisternChange.goalId !== cisternParent
  || Object.keys(cisternChange.previous).join(',') !== 'weight,contains'
  || stockAssessments.weight !== cisternChange.previous.weight + 1
  || JSON.stringify(stockAssessments.contains) !== JSON.stringify([cistern, ...cisternChange.previous.contains])) {
  throw new Error('Changed Mathematics cistern assessment or its parent')
}
canonicalMath.goals = canonicalMath.goals.filter(goal => goal.id !== cistern)
predecessorGoals.delete(cistern)
stockAssessments.weight = cisternChange.previous.weight
stockAssessments.contains = cisternChange.previous.contains
const catalogBeforeCistern = replayMathDigest()
if (catalogBeforeCistern !== cisternReview.previousCatalogSha256WithoutLearningUnits) {
  throw new Error('Cistern assessment does not restore the Mathematics catalog after the complex-number opening')
}
// The Hessian opening precedes complex arithmetic only in the live catalog.
// Undo exactly that addition on the copy used by the earlier layout decisions.
const complexOpening = 'd21d3651-bec2-5511-a63b-379438f8d648'
const complexParent = '248d7dc3-6d85-55b3-8859-584c79869d75'
const complexOpeningReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  addedGoalIds: string[]
  changes: Array<{ goalId: string; previous: { contains: string[] }; addedFields: string[] }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-entry-v1/view-catalog-delta.actual.json',
))
const openingChange = complexOpeningReview.changes[0]
const parentBeforeOpening = predecessorGoals.get(complexParent)
if (catalogBeforeCistern !== complexOpeningReview.currentCatalogSha256WithoutLearningUnits
  || complexOpeningReview.addedGoalIds.join(',') !== complexOpening
  || canonicalMath.goals?.filter(goal => goal.id === complexOpening).length !== 1
  || !parentBeforeOpening || complexOpeningReview.changes.length !== 1
  || openingChange.goalId !== complexParent || openingChange.addedFields.length
  || Object.keys(openingChange.previous).join(',') !== 'contains'
  || JSON.stringify(parentBeforeOpening.contains) !== JSON.stringify([complexOpening, ...openingChange.previous.contains])) {
  throw new Error('Changed Mathematics complex-number opening')
}
canonicalMath.goals = canonicalMath.goals.filter(goal => goal.id !== complexOpening)
predecessorGoals.delete(complexOpening)
parentBeforeOpening.contains = openingChange.previous.contains
const catalogBeforeComplexOpening = replayMathDigest()
if (catalogBeforeComplexOpening !== complexOpeningReview.previousCatalogSha256WithoutLearningUnits) {
  throw new Error('Complex-number opening does not restore the Mathematics catalog after the split')
}
// Reconstitute the pinned pre-split layout on the replay copy only. The normalizer
// and final compilation still read the live Mathematics catalog.
const complexReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  addedGoalIds: string[]
  changes: Array<{ goalId: string; previous: Partial<LearningGoal>; addedFields: Array<keyof LearningGoal> }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-v1/view-catalog-delta.actual.json',
))
if (catalogBeforeComplexOpening !== complexReview.currentCatalogSha256WithoutLearningUnits
  || complexReview.addedGoalIds.join(',') !== [
    'b2fab23f-4b80-5f94-97a8-4e821a1bb642',
    'f198e1c7-2c58-4c41-a444-7b3b4040b07e',
    '0908a10d-9b8c-4c09-8e8f-04e236bd2af8',
    'd4c44697-d842-4346-be8f-38c3b9a305a4',
  ].join(',')
  || complexReview.addedGoalIds.some(id => canonicalMath.goals?.filter(goal => goal.id === id).length !== 1)
  || new Set(complexReview.changes.map(change => change.goalId)).size !== complexReview.changes.length) {
  throw new Error('Changed Mathematics complex-number split')
}
canonicalMath.goals = canonicalMath.goals.filter(goal => !goal.id || !complexReview.addedGoalIds.includes(goal.id))
for (const { goalId, previous, addedFields } of complexReview.changes) {
  const goal = predecessorGoals.get(goalId)
  if (!goal || complexReview.addedGoalIds.includes(goalId) || addedFields.some(field => !(field in goal))) {
    throw new Error(`Invalid Mathematics complex-number replay for ${goalId}`)
  }
  for (const key of addedFields) delete goal[key]
  Object.assign(goal, previous)
}
const catalogBeforeComplex = replayMathDigest()
if (catalogBeforeComplex !== complexReview.previousCatalogSha256WithoutLearningUnits) {
  throw new Error('Complex-number split does not restore the Mathematics catalog after D3 and D7')
}
// D3 and D7 (12 December 2026). Restore the earlier assessment revisions
// and remove the two translations added with each new task. Check every
// changed field as well as both complete projected catalogs.
const modelTaskReview = readJson<{
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
  changes: Array<{
    goalId: string
    previousExamData: NonNullable<LearningGoal['examData']>
    currentExamDataSha256: string
    titleEn: string
    descriptionEn: string
  }>
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/math/tasks/catalog-delta.actual.json',
))
if (catalogBeforeComplex !== modelTaskReview.currentCatalogSha256WithoutLearningUnits
  || modelTaskReview.changes.map(change => change.goalId).join(',') !==
    'c87597fd-4d54-5e9a-a3d0-9a2943d8153c,3b1f0646-fd0e-5d9d-b515-a5a45417a005') {
  throw new Error('Changed Mathematics exponential and trigonometric assessment review')
}
for (const change of modelTaskReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  if (!goal?.examData || goal.titleEn !== change.titleEn || goal.descriptionEn !== change.descriptionEn
    || createHash('sha256').update(JSON.stringify(goal.examData)).digest('hex') !== change.currentExamDataSha256) {
    throw new Error(`Changed reviewed Mathematics assessment ${change.goalId}`)
  }
  goal.examData = change.previousExamData
  delete goal.titleEn
  delete goal.descriptionEn
}
const catalogBeforeModelTasks = replayMathDigest()
if (catalogBeforeModelTasks !== modelTaskReview.previousCatalogSha256WithoutLearningUnits) {
  throw new Error('D3 and D7 do not restore the Mathematics catalog after the tangent slope review')
}
// Restore the earlier secant illustration, text and numerical prerequisite
// on the replay copy. The two approaches now start from the same average rate.
type TangentFields = Pick<LearningGoal, 'requires' | 'description' | 'descriptionEn' | 'resourceLinks'>
const tangentReview = readJson<{
  goalId: string
  previous: TangentFields
  current: TangentFields
  previousCatalogSha256WithoutLearningUnits: string
  currentCatalogSha256WithoutLearningUnits: string
}>(resolve(repoRoot,
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/math/catalog-delta.actual.json',
))
const tangentGoal = predecessorGoals.get(tangentReview.goalId)
if (!tangentGoal || tangentReview.goalId !== '2143e9e8-b176-545b-b2fa-91bbb6c8cf5c'
  || catalogBeforeModelTasks !== tangentReview.currentCatalogSha256WithoutLearningUnits
  || tangentReview.previousCatalogSha256WithoutLearningUnits !== derivativeReview.currentCatalogSha256WithoutLearningUnits
  || Object.entries(tangentReview.current).some(([field, value]) =>
    JSON.stringify(tangentGoal[field as keyof TangentFields]) !== JSON.stringify(value))
  || JSON.stringify(tangentGoal.requires) !== JSON.stringify(['ae20183e-92b5-5521-b8e0-9a8662cf51f5'])
  || JSON.stringify(tangentReview.previous.requires) !== JSON.stringify(['b42bdfcc-3db7-5697-8b3e-69e50962ca86'])) {
  throw new Error('Changed Mathematics tangent slope review')
}
Object.assign(tangentGoal, tangentReview.previous)
const derivativeGoal = predecessorGoals.get(derivativeReview.goalId)
if (!derivativeGoal || derivativeReview.goalId !== '01acfcc8-7204-5c22-8774-13f6383f4fd4'
  || replayMathDigest() !== derivativeReview.currentCatalogSha256WithoutLearningUnits
  || JSON.stringify(derivativeGoal.requires) !== JSON.stringify(derivativeReview.currentRequires)
  || derivativeGoal.description !== derivativeReview.currentText.description
  || derivativeGoal.descriptionEn !== derivativeReview.currentText.descriptionEn
  || JSON.stringify(derivativeReview.previousRequires)
    !== JSON.stringify([...derivativeReview.currentRequires, '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'])) {
  throw new Error('Changed Mathematics derivative function prerequisite review')
}
derivativeGoal.requires = derivativeReview.previousRequires
derivativeGoal.description = derivativeReview.previousText.description
derivativeGoal.descriptionEn = derivativeReview.previousText.descriptionEn
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
    !== derivativeReview.previousCatalogSha256WithoutLearningUnits
  || derivativeReview.previousCatalogSha256WithoutLearningUnits !== feedbackImageReview.catalogSha256WithoutLearningUnits) {
  throw new Error('Derivative function review does not restore the reviewed Mathematics image replacements')
}
for (const image of feedbackImageReview.images) {
  const goal = predecessorGoals.get(image.goalId)
  if (!goal) throw new Error(`Missing illustrated Mathematics goal ${image.goalId}`)
  goal.resourceLinks = image.previousResourceLinks
}
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
    !== extremumReview.currentCatalogSha256WithoutLearningUnits
  || extremumReview.previousCatalogSha256WithoutLearningUnits
    !== taskEdgesReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('Current Mathematics catalog differs from the reviewed extremum package 1')
}
const extremumAddedIds = new Set(extremumReview.addedGoals.map(goal => goal.goalId))
if (extremumAddedIds.size !== 2 || [...extremumAddedIds].some(id => !predecessorGoals.has(id))) {
  throw new Error('Changed extremum package 1 goals')
}
canonicalMath.goals = canonicalMath.goals?.filter(goal => !extremumAddedIds.has(goal.id!))
for (const change of extremumReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  const fields = Object.keys(change.current) as Array<keyof ExtremumReviewedFields>
  if (!goal || fields.length === 0
    || JSON.stringify(Object.keys(change.previous)) !== JSON.stringify(fields)
    || fields.some(field => JSON.stringify(goal[field]) !== JSON.stringify(change.current[field]))) {
    throw new Error(`Changed extremum package 1 review for ${change.goalId}`)
  }
  Object.assign(goal, change.previous)
}
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== taskEdgesReview.currentCatalogSha256WithoutLearningUnits
  || taskEdgesReview.previousCatalogSha256WithoutLearningUnits
    !== lkB1EdgesReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('Extremum package 1 amendment did not replay the reviewed task edges of issue #437')
}
for (const change of taskEdgesReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  if (!goal?.examData || JSON.stringify(goal.requires) !== JSON.stringify(change.current.requires)
    || JSON.stringify(goal.examData.coveredGoalIds ?? null) !== JSON.stringify(change.current.coveredGoalIds)) {
    throw new Error(`Changed issue-437 task-edge review for ${change.goalId}`)
  }
  goal.requires = change.previous.requires
  if (change.previous.coveredGoalIds === null) delete goal.examData.coveredGoalIds
  else goal.examData.coveredGoalIds = change.previous.coveredGoalIds
}
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== lkB1EdgesReview.currentCatalogSha256WithoutLearningUnits
  || lkB1EdgesReview.previousCatalogSha256WithoutLearningUnits !== normalFormReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('Issue-437 amendment did not replay the reviewed edges of LK B1')
}
for (const change of lkB1EdgesReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  if (!goal?.examData || JSON.stringify(goal.requires) !== JSON.stringify(change.current.requires)
    || JSON.stringify(goal.examData.coveredGoalIds ?? null) !== JSON.stringify(change.current.coveredGoalIds)) {
    throw new Error(`Changed LK B1 edge review for ${change.goalId}`)
  }
  goal.requires = change.previous.requires
  if (change.previous.coveredGoalIds === null) delete goal.examData.coveredGoalIds
  else goal.examData.coveredGoalIds = change.previous.coveredGoalIds
}
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== normalFormReview.currentCatalogSha256WithoutLearningUnits
  || normalFormReview.previousCatalogSha256WithoutLearningUnits
    !== abiturPrerequisitesReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('LK B1 amendment did not replay the reviewed normal-form prerequisites of case 9')
}
for (const change of normalFormReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  const fields = Object.keys(change.current) as Array<keyof NormalFormReviewedFields>
  if (!goal || !fields.includes('requires')
    || JSON.stringify(Object.keys(change.previous)) !== JSON.stringify(fields)
    || fields.some(field => JSON.stringify(goal[field]) !== JSON.stringify(change.current[field]))) {
    throw new Error(`Changed case-9 review for ${change.goalId}`)
  }
  Object.assign(goal, change.previous)
}
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== abiturPrerequisitesReview.currentCatalogSha256WithoutLearningUnits
  || abiturPrerequisitesReview.previousCatalogSha256WithoutLearningUnits !== solidPropertiesReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('Case-9 amendment did not replay the reviewed Abitur-task prerequisites')
}
for (const change of abiturPrerequisitesReview.changes) {
  const goal = predecessorGoals.get(change.goalId)
  if (!goal?.examData || JSON.stringify(goal.requires) !== JSON.stringify(change.current.requires)
    || JSON.stringify(goal.examData.coveredGoalIds ?? null) !== JSON.stringify(change.current.coveredGoalIds)) {
    throw new Error(`Changed Abitur-task prerequisite review for ${change.goalId}`)
  }
  goal.requires = change.previous.requires
  if (change.previous.coveredGoalIds === null) delete goal.examData.coveredGoalIds
  else goal.examData.coveredGoalIds = change.previous.coveredGoalIds
}
const solidPropertiesGoal = predecessorGoals.get(solidPropertiesReview.goalId)
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== solidPropertiesReview.currentCatalogSha256WithoutLearningUnits
  || !solidPropertiesGoal
  || solidPropertiesGoal.description !== solidPropertiesReview.current.description
  || solidPropertiesGoal.descriptionEn !== solidPropertiesReview.current.descriptionEn
  || JSON.stringify(solidPropertiesGoal.resourceLinks) !== JSON.stringify(solidPropertiesReview.current.resourceLinks)) {
  throw new Error('Current Mathematics catalog differs from the reviewed solid-properties amendment')
}
Object.assign(solidPropertiesGoal, solidPropertiesReview.previous)
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== accessReview.currentCatalogSha256WithoutLearningUnits) {
  throw new Error('Solid-properties amendment did not replay the reviewed H5 predecessor')
}
for (const change of accessReview.changes) {
  const goal = predecessorGoals.get(change.id)
  if (!goal || JSON.stringify(goal.requires) !== JSON.stringify(change.newRequires)) {
    throw new Error(`Changed H5 prerequisite review for ${change.id}`)
  }
  goal.requires = change.oldRequires
}
const toolSettingsGoal = predecessorGoals.get(toolSettingsReview.goalId)
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex') !== toolSettingsReview.currentCatalogSha256WithoutLearningUnits
  || !toolSettingsGoal
  || toolSettingsGoal.description !== toolSettingsReview.current.description
  || toolSettingsGoal.descriptionEn !== toolSettingsReview.current.descriptionEn
  || JSON.stringify(toolSettingsGoal.requires) !== JSON.stringify(toolSettingsReview.current.requires)
  || JSON.stringify(toolSettingsGoal.resourceLinks) !== JSON.stringify(toolSettingsReview.current.resourceLinks)) {
  throw new Error('Current Mathematics catalog differs from the reviewed tool-settings amendment')
}
toolSettingsGoal.description = toolSettingsReview.previous.description
toolSettingsGoal.descriptionEn = toolSettingsReview.previous.descriptionEn
toolSettingsGoal.requires = toolSettingsReview.previous.requires
toolSettingsGoal.resourceLinks = toolSettingsReview.previous.resourceLinks
if (createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
  !== hesseRequiresReview.newSha256WithoutLearningUnitLayer) {
  throw new Error('Tool-settings amendment did not replay the reviewed H2 predecessor')
}
for (const change of hesseRequiresReview.changes) {
  const goal = predecessorGoals.get(change.id)
  if (!goal || JSON.stringify(goal.requires) !== JSON.stringify(change.newRequires)) {
    throw new Error(`Changed H2 prerequisite review for ${change.id}`)
  }
  goal.requires = change.oldRequires
}
for (const change of hesseRequiresReview.derivedApplicabilityChanges) {
  const goal = predecessorGoals.get(change.goalId)
  if (!goal?.applicability || JSON.stringify(goal.applicability.jurisdiction) !== JSON.stringify(change.after)) {
    throw new Error(`Changed H2 derived jurisdiction for ${change.goalId}`)
  }
  goal.applicability.jurisdiction = change.before
}
const reviewedText = hesseRequiresReview.reviewedTextChange
const textGoal = predecessorGoals.get(reviewedText.goalId)
const { before, after } = reviewedText
if (!textGoal || textGoal.description !== after.description || textGoal.descriptionEn !== after.descriptionEn) {
  throw new Error(`Changed H2 reviewed goal text for ${reviewedText.goalId}`)
}
const imageLinks = textGoal.resourceLinks?.filter(link => link.url === reviewedText.resourceUrl) ?? []
if (imageLinks.length !== 1 || imageLinks[0].altText !== after.imageAltText) {
  throw new Error(`Changed H2 reviewed alternative text for ${reviewedText.goalId}`)
}
textGoal.description = before.description
textGoal.descriptionEn = before.descriptionEn
imageLinks[0].altText = before.imageAltText
const predecessorSha256 = createHash('sha256').update(JSON.stringify(canonicalMath, null, 2) + '\n').digest('hex')
if (predecessorSha256 !== hesseRequiresReview.oldSha256WithoutLearningUnitLayer) {
  throw new Error('H2 changes did not replay the reviewed Mathematics predecessor')
}
// Replay the locked duration input without the reviewed additive V1 graph.
if (planarVectorIds.size > 0) {
  canonicalMath.goals = canonicalMath.goals?.filter(goal => !planarVectorIds.has(goal.id!))
  for (const goal of canonicalMath.goals ?? []) {
    if (goal.contains?.some(id => planarVectorIds.has(id))) {
      goal.contains = goal.contains.filter(id => !planarVectorIds.has(id))
    }
    if (goal.requires?.some(id => planarVectorIds.has(id))) {
      goal.requires = goal.requires.filter(id => !planarVectorIds.has(id))
    }
  }
}
const sourceExtraction = readJson<{ sourceGoals?: SourceGoal[] }>(sourceExtractionPath)
const mappingReview = readJson<{ mappings?: MappingEntry[] }>(mappingPath)
const stagePlacementPolicy = readJson<MathDurationStagePlacementPolicy>(resolve(
  scriptDir, 'config/math-duration-stage-placement-policy.json',
))
const readBaseView = (fileName: string): CompositionView => {
  const retained = stagePlacementPolicy.baseViews?.[fileName]
  if (!retained) throw new Error(`Missing authored Mathematics duration input: ${fileName}`)
  return structuredClone(retained) as CompositionView
}
const baseGkView = readBaseView('de-he-gk.view.json')
const baseLkView = readBaseView('de-he-lk.view.json')
const rpSourceExtraction = readJson<{ sourceGoals?: SourceGoal[] }>(rpSourceExtractionPath)
const rpMappingReview = readJson<{ mappings?: MappingEntry[] }>(rpMappingPath)
const baseRpGkView = readBaseView('de-rp-gk.view.json')
const baseRpLkView = readBaseView('de-rp-lk.view.json')
const shSourceJson = readJson<{ goals?: LearningGoal[] }>(shSourceJsonPath)
const shMappingReview = readJson<{ mappings?: MappingEntry[] }>(shMappingPath)
const baseShGkView = readBaseView('de-sh-gk.view.json')
const baseShLkView = readBaseView('de-sh-lk.view.json')
const splitLayoutPlan = readJson<SplitLayoutPlan>(splitLayoutPlanPath)
if (JSON.stringify(stagePlacementPolicy.views.map(view => view.fileName).sort())
  !== JSON.stringify([...GENERATED_VIEW_PATHS].sort())) {
  throw new Error('The Mathematics duration stage-placement policy must cover exactly the generated views')
}
const semanticKindLedger = readJson<{ decisions?: SemanticKindDecision[] }>(semanticKindLedgerPath)
const canonicalMathRelativePath =
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
// SHA-256 of the canonical file without its learning-unit layer; equals the raw file hash
// for a file without learning units, so a unit edit does not stale the reviewed layout.
const canonicalMathSha256 = sha256WithoutLearningUnitLayer(planarVectorIds.size > 0
  ? Buffer.from(`${JSON.stringify(canonicalMath, null, 2)}
`) : canonicalMathBytes)

if (
  splitLayoutPlan.schemaVersion !== 1
  || splitLayoutPlan.status !== 'APPROVED_REVIEWED_LAYOUT'
  || splitLayoutPlan.inputs?.canonical?.path !== canonicalMathRelativePath
  || splitLayoutPlan.inputs?.canonical?.sha256 !== canonicalMathSha256
  || splitLayoutPlan.sek1Templates.length !== splitLayoutPlan.counts.sek1TemplateCount
  || splitLayoutPlan.sek1Templates.reduce((sum, template) => sum + template.placements.length, 0)
    !== splitLayoutPlan.counts.splitPlacementCount
) {
  throw new Error(`Invalid reviewed split-layout plan ${splitLayoutPlanPath}`)
}

for (const input of splitLayoutPlan.inputs.additiveAdjudications ?? []) {
  const absolutePath = resolve(repoRoot, input.path)
  const bytes = readFileSync(absolutePath)
  const fileSha256 = createHash('sha256').update(bytes).digest('hex')
  const adjudication = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>
  const digestPayload = structuredClone(adjudication)
  delete digestPayload.adjudicationDigest
  const adjudicationDigest = `sha256:${createHash('sha256')
    .update(JSON.stringify(digestPayload))
    .digest('hex')}`
  if (
    fileSha256 !== input.fileSha256
    || adjudication.adjudicationDigest !== input.adjudicationDigest
    || adjudicationDigest !== input.adjudicationDigest
  ) {
    throw new Error(`Invalid additive split-layout adjudication ${input.path}`)
  }
}

for (const input of splitLayoutPlan.inputs.sourceScopeDecisions ?? []) {
  const actual = createHash('sha256').update(readFileSync(resolve(repoRoot, input.path))).digest('hex')
  if (actual !== input.sha256) throw new Error(`Stale source-scope decision ${input.path}`)
}

const splitLayoutTemplateByFileName = new Map(
  splitLayoutPlan.sek1Templates.map((template) => [template.fileName, template]),
)

const goalById = new Map(
  (canonicalMath.goals ?? []).flatMap((goal) => goal.id ? [[goal.id, goal]] as const : []),
)
const semanticKindByGoalId = new Map(
  (semanticKindLedger.decisions ?? []).flatMap((decision) => (
    decision.goalId && decision.decisionStatus === 'authoritative'
      ? [[decision.goalId, decision.semanticKind ?? '']] as const
      : []
  )),
)
const sourceGoalById = new Map(
  (sourceExtraction.sourceGoals ?? []).flatMap((goal) => goal.id ? [[goal.id, goal]] as const : []),
)
const rpSourceGoalById = new Map(
  (rpSourceExtraction.sourceGoals ?? []).flatMap((goal) => goal.id ? [[goal.id, goal]] as const : []),
)
const shSourceGoalById = new Map(
  (shSourceJson.goals ?? []).flatMap((goal) => goal.id ? [[goal.id, goal]] as const : []),
)

const atomicDescendantCache = new Map<string, string[]>()
const collectAtomicDescendantIds = (goalId: string, visiting: Set<string> = new Set()): string[] => {
  const cached = atomicDescendantCache.get(goalId)
  if (cached) return cached
  if (visiting.has(goalId)) return []

  const goal = goalById.get(goalId)
  if (!goal) return []
  const children = goal.contains ?? []
  if (children.length === 0) {
    atomicDescendantCache.set(goalId, [goalId])
    return [goalId]
  }

  const nextVisiting = new Set(visiting)
  nextVisiting.add(goalId)
  const atomicIds = Array.from(new Set(children.flatMap((childId) => collectAtomicDescendantIds(childId, nextVisiting))))
  atomicDescendantCache.set(goalId, atomicIds)
  return atomicIds
}

const canonicalSek1Year = (goalId: string): string | null => {
  const goal = goalById.get(goalId)
  const phase = goal?.dimensionTags?.phase ?? goal?.phase ?? ''
  const match = phase.match(/^J(5|6|7|8|9|10)$/)
  return match?.[1] ?? null
}

const isCanonicalSek1AtomicGoal = (goalId: string): boolean => {
  const goal = goalById.get(goalId)
  if (!goal || (goal.contains?.length ?? 0) > 0) return false
  if (canonicalSek1Year(goalId) !== null) return true
  const phase = goal.dimensionTags?.phase ?? goal.phase ?? ''
  const topicCode = goal.dimensionTags?.topicCode ?? ''
  return (phase === 'GLOBAL' || phase === 'SekI') && topicCode.includes('.SEK1.')
}

const isGoalApplicableToJurisdiction = (goalId: string, jurisdiction: string): boolean => {
  const jurisdictions = goalById.get(goalId)?.applicability?.jurisdiction
  return !jurisdictions || jurisdictions.includes(jurisdiction)
}

for (const template of splitLayoutPlan.sek1Templates) {
  const overrideGoalIds = template.prerequisiteOnlyOverrideGoalIds ?? []
  if (!Array.isArray(overrideGoalIds)) {
    throw new Error(`${template.fileName}: prerequisite-only overrides must be an array`)
  }
  const seen = new Set<string>()
  for (const goalId of overrideGoalIds) {
    if (typeof goalId !== 'string' || !goalId.trim()) {
      throw new Error(`${template.fileName}: prerequisite-only override must have a goal ID`)
    }
    if (seen.has(goalId)) {
      throw new Error(`${template.fileName}: duplicate prerequisite-only override ${goalId}`)
    }
    seen.add(goalId)
    const goal = goalById.get(goalId)
    if (!goal) {
      throw new Error(`${template.fileName}: missing prerequisite-only override goal ${goalId}`)
    }
    if ((goal.contains?.length ?? 0) > 0) {
      throw new Error(`${template.fileName}: prerequisite-only override ${goalId} is not atomic`)
    }
  }
  const additionalTargetGoalIds = template.additionalTargetGoalIds ?? []
  if (!Array.isArray(additionalTargetGoalIds)) {
    throw new Error(`${template.fileName}: additional targets must be an array`)
  }
  const jurisdiction = template.fileName.split('-').slice(0, 2).join('-').toUpperCase()
  const nonTargetGoalIds = new Set([
    ...(template.excludedGoalIds ?? []),
    ...(template.prerequisiteOnlyGoalIds ?? []),
    ...overrideGoalIds,
  ])
  const seenTargets = new Set<string>()
  for (const goalId of additionalTargetGoalIds) {
    if (typeof goalId !== 'string' || !goalId.trim()) {
      throw new Error(`${template.fileName}: additional target must have a goal ID`)
    }
    if (seenTargets.has(goalId)) {
      throw new Error(`${template.fileName}: duplicate additional target ${goalId}`)
    }
    seenTargets.add(goalId)
    const goal = goalById.get(goalId)
    if (!goal || (goal.contains?.length ?? 0) > 0 || semanticKindByGoalId.get(goalId) !== 'curricularAtomic') {
      throw new Error(`${template.fileName}: additional target ${goalId} must be an existing curricular atom`)
    }
    if (!isGoalApplicableToJurisdiction(goalId, jurisdiction)) {
      throw new Error(`${template.fileName}: additional target ${goalId} is not applicable to ${jurisdiction}`)
    }
    if (nonTargetGoalIds.has(goalId)) {
      throw new Error(`${template.fileName}: additional target ${goalId} is also explicitly excluded`)
    }
  }
}

interface CompleteSek1RouteBucketsOptions<TBucket extends string> {
  jurisdiction: string
  durationModel: DurationModel
  buckets: Record<TBucket, string[]>
  supplementGoalIds?: string[]
  routeSeedGoalIds?: string[]
  additionalTargetGoalIds?: string[]
  excludedGoalIds?: Set<string>
  blockedPrerequisiteGoalIds?: Set<string>
  bucketForCanonicalYear: (year: string) => TBucket | null
}

/**
 * Keeps every generated, source-backed Sek-I target route executable under
 * the composition runtime's fail-closed direct-requirement semantics. The
 * reviewed source mappings decide the initial target set; they do not always
 * enumerate every canonical prerequisite of those targets. Applicable
 * prerequisites therefore remain ordinary visible targets in their canonical
 * year bucket. prerequisiteOnly would make them impossible to learn from a
 * fresh learner state.
 */
const completeSek1RouteBuckets = <TBucket extends string>({
  jurisdiction,
  durationModel,
  buckets,
  supplementGoalIds = [],
  routeSeedGoalIds = [],
  additionalTargetGoalIds = [],
  excludedGoalIds = new Set<string>(),
  blockedPrerequisiteGoalIds = new Set<string>(),
  bucketForCanonicalYear,
}: CompleteSek1RouteBucketsOptions<TBucket>): Record<TBucket, string[]> => {
  const completedBuckets = Object.fromEntries(
    Object.entries(buckets).map(([bucket, goalIds]) => [
      bucket,
      // Existing split overrides verify their original mapped membership before
      // removing it. Keep these blocked atoms for that check, never as seeds.
      new Set((goalIds as string[]).filter((goalId) => (
        isGoalApplicableToJurisdiction(goalId, jurisdiction) || blockedPrerequisiteGoalIds.has(goalId)
      ))),
    ]),
  ) as Record<TBucket, Set<string>>
  const placedGoalIds = new Set([
    ...(Object.values(completedBuckets) as Set<string>[]).flatMap((goalIds) => [...goalIds]),
    ...supplementGoalIds,
  ])
  for (const goalId of additionalTargetGoalIds) {
    // Cross-stage goals already placed outside Sek I retain their existing parent.
    if (excludedGoalIds.has(goalId) || placedGoalIds.has(goalId)) continue
    if (blockedPrerequisiteGoalIds.has(goalId)) {
      throw new Error(`${jurisdiction} ${durationModel}: additional target ${goalId} is blocked by the reviewed layout`)
    }
    const year = canonicalSek1Year(goalId)
    const bucket = year === null ? null : bucketForCanonicalYear(year)
    if (bucket === null || completedBuckets[bucket] === undefined) {
      throw new Error(`No ${jurisdiction} ${durationModel} bucket for additional target ${goalId}`)
    }
    completedBuckets[bucket].add(goalId)
    placedGoalIds.add(goalId)
  }
  const presentGoalIds = new Set<string>([
    SEK1_MOTIVATION_GOAL_ID,
    SEK1_MEMORY_GOAL_ID,
    ...(Object.values(completedBuckets) as Set<string>[]).flatMap((goalIds) => Array.from(goalIds)),
    ...supplementGoalIds,
    ...routeSeedGoalIds,
    ...excludedGoalIds,
    ...blockedPrerequisiteGoalIds,
  ])
  const queued = new Set<string>()
  const queue: Array<{ goalId: string; bucketHint: TBucket | null }> = []
  const bucketByGoalId = new Map<string, TBucket>()
  Object.entries(completedBuckets).forEach(([bucket, goalIds]) => {
    ;(goalIds as Set<string>).forEach((goalId) => bucketByGoalId.set(goalId, bucket as TBucket))
  })
  const enqueueSek1Atomic = (goalId: string, bucketHint: TBucket | null = null) => {
    if (!isCanonicalSek1AtomicGoal(goalId)) return
    if (!isGoalApplicableToJurisdiction(goalId, jurisdiction)) return
    if (
      queued.has(goalId)
      || excludedGoalIds.has(goalId)
      || blockedPrerequisiteGoalIds.has(goalId)
    ) return
    queued.add(goalId)
    queue.push({ goalId, bucketHint: bucketByGoalId.get(goalId) ?? bucketHint })
  }

  Object.entries(completedBuckets).forEach(([bucket, goalIds]) => {
    ;(goalIds as Set<string>).forEach((goalId) => enqueueSek1Atomic(goalId, bucket as TBucket))
  })
  supplementGoalIds.forEach((goalId) => {
    const year = canonicalSek1Year(goalId)
    enqueueSek1Atomic(goalId, year ? bucketForCanonicalYear(year) : null)
  })
  routeSeedGoalIds.forEach((goalId) => {
    const year = canonicalSek1Year(goalId)
    enqueueSek1Atomic(goalId, year ? bucketForCanonicalYear(year) : null)
  })
  while (queue.length > 0) {
    const next = queue.shift()
    if (!next) continue
    const { goalId, bucketHint } = next
    const goal = goalById.get(goalId)
    for (const requiredId of goal?.requires ?? []) {
      const requiredGoal = goalById.get(requiredId)
      if (!requiredGoal) {
        throw new Error(`Missing canonical prerequisite ${requiredId} required by ${goalId}`)
      }
      if (!isGoalApplicableToJurisdiction(requiredId, jurisdiction)) {
        throw new Error(
          `${jurisdiction} Sek-I target ${goalId} requires inapplicable goal ${requiredId}`,
        )
      }
      if (presentGoalIds.has(requiredId)) {
        enqueueSek1Atomic(requiredId, bucketByGoalId.get(requiredId) ?? bucketHint)
        continue
      }

      if ((requiredGoal.contains?.length ?? 0) > 0) {
        throw new Error(`Sek-I route goal ${goalId} directly requires non-atomic goal ${requiredId}`)
      }
      if (!isCanonicalSek1AtomicGoal(requiredId)) {
        throw new Error(
          `${jurisdiction} Sek-I route goal ${goalId} requires out-of-stage goal ${requiredId} while generating ${durationModel}`,
        )
      }
      const requiredYear = canonicalSek1Year(requiredId)
      const bucket = requiredYear === null ? bucketHint : bucketForCanonicalYear(requiredYear)
      if (bucket === null || completedBuckets[bucket] === undefined) {
        throw new Error(
          `No ${jurisdiction} ${durationModel} bucket for Sek-I prerequisite ${requiredId} required by ${goalId}`,
        )
      }

      completedBuckets[bucket].add(requiredId)
      bucketByGoalId.set(requiredId, bucket)
      presentGoalIds.add(requiredId)
      enqueueSek1Atomic(requiredId, bucket)
    }
  }

  return Object.fromEntries(
    Object.entries(completedBuckets).map(([bucket, goalIds]) => [
      bucket,
      sortGoalIdsByTitle(goalIds as Set<string>, goalById),
    ]),
  ) as Record<TBucket, string[]>
}

const sek1ExamGoalIds = new Set(Object.values(SEK1_EXAM_FOLDER_IDS_BY_YEAR).flatMap((folderId) => [
  folderId,
  ...collectAtomicDescendantIds(folderId),
]))

const evidenceAtomicIdsByDuration = Object.fromEntries(
  durationModels.map((durationModel) => [durationModel, new Set<string>()]),
) as Record<DurationModel, Set<string>>
const evidenceDurationsByAtomicId = new Map<string, Set<DurationModel>>()
const rawBuckets = Object.fromEntries(
  durationModels.map((durationModel) => [
    durationModel,
    Object.fromEntries(yearLabelsByDuration.G9.map((year) => [year, new Set<string>()])),
  ]),
) as Record<DurationModel, Record<string, Set<string>>>

for (const mapping of mappingReview.mappings ?? []) {
  if (!mapping.legacyGoalId || !mapping.canonicalGoalId) continue

  const sourceGoal = sourceGoalById.get(mapping.legacyGoalId)
  const durationModel = normalizeDurationModel(extractTagValue(sourceGoal?.tags, 'durationModel:') ?? undefined)
  const grade = extractTagValue(sourceGoal?.tags, 'grade:')
  if (!sourceGoal || !durationModel || !grade || !rawBuckets[durationModel][grade]) continue

  collectAtomicDescendantIds(mapping.canonicalGoalId).forEach((atomicGoalId) => {
    rawBuckets[durationModel][grade].add(atomicGoalId)
    evidenceAtomicIdsByDuration[durationModel].add(atomicGoalId)
    const durations = evidenceDurationsByAtomicId.get(atomicGoalId) ?? new Set<DurationModel>()
    durations.add(durationModel)
    evidenceDurationsByAtomicId.set(atomicGoalId, durations)
  })
}

const assignPrimaryGradeBuckets = (durationModel: DurationModel, excludedGoalIds: Set<string> = new Set()) => {
  const assigned = new Set<string>()
  const buckets = Object.fromEntries(
    yearLabelsByDuration[durationModel].map((year) => {
      const yearGoalIds = sortGoalIdsByTitle(rawBuckets[durationModel][year] ?? [], goalById)
        .filter((goalId) => {
          if (excludedGoalIds.has(goalId)) return false
          if (sek1ExamGoalIds.has(goalId)) return false
          if (assigned.has(goalId)) return false
          assigned.add(goalId)
          return true
        })
      return [year, yearGoalIds]
    }),
  ) as Record<string, string[]>
  const template = splitLayoutTemplateByFileName.get(`de-he-seki-${durationModel.toLowerCase()}.view.json`)
  for (const [goalId, year] of Object.entries(template?.primaryYearOverrides ?? {})) {
    const isCanonicalPlacement = canonicalMath.goalPlacements?.some((placement) => (
      placement.goalId === goalId
      && placement.unitId === `de-gym-math-j${year}`
      && placement.relation === 'primary'
      && placement.context?.jurisdiction === 'DE-HE'
      && placement.context?.stage === 'SekI'
      && placement.context?.durationModel === durationModel
    ))
    if (!isCanonicalPlacement) {
      throw new Error(`HE ${durationModel} year override ${goalId} contradicts canonical placements`)
    }
    if (excludedGoalIds.has(goalId)) continue
    if (!assigned.has(goalId) || !buckets[year]) {
      throw new Error(`Invalid source-backed HE ${durationModel} year override ${goalId}: ${year}`)
    }
    Object.keys(buckets).forEach((key) => { buckets[key] = buckets[key].filter((id) => id !== goalId) })
    buckets[year] = sortGoalIdsByTitle([...buckets[year], goalId], goalById)
  }
  return buckets
}

const baseSek1SupplementIds = Array.from(new Set([
  ...collectGoalEntriesFromStructure(baseGkView.rootNodes, 'he-g8-g9-supplements'),
  ...collectGoalEntriesFromStructure(baseGkView.rootNodes, 'he-source-extraction-supplements-seki'),
])).filter((goalId) => !sek1ExamGoalIds.has(goalId))

const createGoalEntry = (goalId: string): CompositionNode => {
  const goal = goalById.get(goalId)
  if (!goal) throw new Error(`Cannot generate missing canonical goal ${goalId}`)
  if ((goal.contains?.length ?? 0) > 0) {
    throw new Error(`Generated direct target ${goalId} is a cluster; use an adjudicated spanning-tree subtree instead`)
  }
  return { kind: 'goalEntry', goalId }
}

const createCanonicalSubtree = (goalId: string, displayLabel?: string): CompositionNode => ({
  kind: 'canonicalSubtree',
  goalId,
  ...(displayLabel ? { displayLabel } : {}),
})

const createSek1ExamFolderEntry = (year: string): CompositionNode => {
  const goalId = SEK1_EXAM_FOLDER_IDS_BY_YEAR[year]
  if (!goalId) {
    throw new Error(`No Sek-I exam folder configured for year ${year}`)
  }
  return createCanonicalSubtree(goalId, `Prüfungen Jahrgangsstufe ${year}`)
}

const createSek1CommonTail = (): CompositionNode[] => [
  createCanonicalSubtree(SEK1_MEMORY_GOAL_ID),
]

const collectAtomicGoalIdsFromNodes = (nodes: CompositionNode[]): Set<string> => {
  const result = new Set<string>()
  const visit = (node: CompositionNode) => {
    if (node.kind === 'structure') {
      node.children.forEach(visit)
      return
    }
    if (node.kind === 'landscapeEntry' || node.projectionRole === 'prerequisiteOnly') return
    collectAtomicDescendantIds(node.goalId).forEach((goalId) => result.add(goalId))
  }
  nodes.forEach(visit)
  return result
}

const removeDirectGoalReferences = (
  nodes: CompositionNode[],
  removeGoalIds: ReadonlySet<string>,
): CompositionNode[] => nodes.flatMap<CompositionNode>((node) => {
  if (node.kind !== 'structure') {
    return node.kind !== 'landscapeEntry' && removeGoalIds.has(node.goalId) ? [] : [node]
  }
  return [{
    ...node,
    children: removeDirectGoalReferences(node.children, removeGoalIds),
  }]
})

const findStructureNode = (nodes: CompositionNode[], structureId: string): Extract<CompositionNode, { kind: 'structure' }> | null => {
  for (const node of nodes) {
    if (node.kind !== 'structure') continue
    if (node.id === structureId) return node
    const child = findStructureNode(node.children, structureId)
    if (child) return child
  }
  return null
}

const filterLayoutNodeByExcludedGoals = (
  node: CompositionNode,
  excludedGoalIds: ReadonlySet<string>,
): CompositionNode | null => {
  if (node.kind === 'landscapeEntry') return clone(node)
  if (node.kind === 'structure') {
    const children = node.children
      .map((child) => filterLayoutNodeByExcludedGoals(child, excludedGoalIds))
      .filter((child): child is CompositionNode => child !== null)
    return children.length > 0 ? { ...clone(node), children } : null
  }

  const atomicGoalIds = collectAtomicDescendantIds(node.goalId)
  const retainedAtomicGoalIds = atomicGoalIds.filter((goalId) => !excludedGoalIds.has(goalId))
  if (retainedAtomicGoalIds.length === 0) return null
  if (retainedAtomicGoalIds.length === atomicGoalIds.length) return clone(node)
  if (node.kind === 'goalEntry') {
    throw new Error(`Cannot partially filter atomic goal entry ${node.goalId}`)
  }

  const goal = goalById.get(node.goalId)
  const children = (goal?.contains ?? [])
    .map((childGoalId) => filterLayoutNodeByExcludedGoals(
      { kind: 'canonicalSubtree', goalId: childGoalId },
      excludedGoalIds,
    ))
    .filter((child): child is CompositionNode => child !== null)
  if (children.length === 0) return null
  return {
    kind: 'structure',
    id: `canonical-selection-${node.goalId}`,
    label: node.displayLabel?.trim() || goal?.title || node.goalId,
    children,
  }
}

interface ReviewedLayoutRouteContext {
  blockedPrerequisiteGoalIds: Set<string>
  replacementTargetGoalIds: string[]
  additionalTargetGoalIds: string[]
}

/**
 * A reviewed split placement may replace a broad mapped atom set with a
 * narrower source-backed selection. Replacement targets must seed route
 * closure even though they are only inserted after bucket generation. Atoms
 * deliberately left out by that replacement must never be reintroduced by
 * prerequisite closure.
 */
const reviewedLayoutRouteContext = (
  templateFileName: string,
  excludedGoalIds: ReadonlySet<string> = new Set<string>(),
): ReviewedLayoutRouteContext => {
  const template = splitLayoutTemplateByFileName.get(templateFileName)
  if (!template) throw new Error(`Missing reviewed split-layout template ${templateFileName}`)
  const effectiveExcludedGoalIds = new Set([
    ...excludedGoalIds,
    ...(template.excludedGoalIds ?? []),
    ...(template.prerequisiteOnlyGoalIds ?? []),
  ])
  const replacementTargetGoalIds = new Set<string>()
  for (const placement of template.placements) {
    const replacement = filterLayoutNodeByExcludedGoals(
      placement.replacementNode,
      effectiveExcludedGoalIds,
    )
    if (!replacement) continue
    collectAtomicGoalIdsFromNodes([replacement])
      .forEach((goalId) => replacementTargetGoalIds.add(goalId))
  }

  const blockedPrerequisiteGoalIds = new Set<string>(effectiveExcludedGoalIds)
  ;(template.prerequisiteOnlyOverrideGoalIds ?? [])
    .forEach((goalId) => blockedPrerequisiteGoalIds.add(goalId))
  template.placements
    .flatMap((placement) => placement.removeAtomicGoalIds)
    .filter((goalId) => !replacementTargetGoalIds.has(goalId))
    .forEach((goalId) => blockedPrerequisiteGoalIds.add(goalId))

  return {
    blockedPrerequisiteGoalIds,
    replacementTargetGoalIds: sortGoalIdsByTitle(replacementTargetGoalIds, goalById),
    additionalTargetGoalIds: template.additionalTargetGoalIds ?? [],
  }
}

const legacyExamRouteSeedGoalIds = (
  jurisdiction: string,
  years: string[],
): string[] => sortGoalIdsByTitle(
  years.flatMap((year) => {
    const folderId = SEK1_EXAM_FOLDER_IDS_BY_YEAR[year]
    return folderId ? collectAtomicDescendantIds(folderId) : []
  }).filter((goalId) => {
    const goal = goalById.get(goalId)
    return isGoalApplicableToJurisdiction(goalId, jurisdiction)
      && (goal?.nodeKind === 'exam' || Boolean(goal?.examData))
      && goal?.extendedData?.applicabilityFromRequires !== true
  }),
  goalById,
)

const applyReviewedSplitLayout = (
  sek1Node: CompositionNode,
  templateFileName: string,
  excludedGoalIds: ReadonlySet<string> = new Set<string>(),
): CompositionNode => {
  const template = splitLayoutTemplateByFileName.get(templateFileName)
  if (!template) throw new Error(`Missing reviewed split-layout template ${templateFileName}`)
  if (template.placements.length !== template.placementCount) {
    throw new Error(`Split-layout placement count mismatch for ${templateFileName}`)
  }

  const effectiveExcludedGoalIds = new Set([
    ...excludedGoalIds,
    ...(template.excludedGoalIds ?? []),
    ...(template.prerequisiteOnlyGoalIds ?? []),
  ])

  const beforeAtomicGoalIds = collectAtomicGoalIdsFromNodes([sek1Node])
  const removeGoalIds = new Set(template.placements.flatMap((placement) => placement.removeAtomicGoalIds))
  const transformed = removeDirectGoalReferences([clone(sek1Node)], removeGoalIds)[0]
  if (!transformed || transformed.kind !== 'structure') {
    throw new Error(`Reviewed split layout removed the Sek-I root for ${templateFileName}`)
  }

  const replacementSortGoalIdByStructureId = new Map<string, string>()
  for (const placement of template.placements) {
    const parent = findStructureNode([transformed], placement.parentStructureId)
    if (!parent) {
      throw new Error(
        `${templateFileName}: missing placement parent ${placement.parentStructureId} for ${placement.splitCode}`,
      )
    }
    const replacement = filterLayoutNodeByExcludedGoals(placement.replacementNode, effectiveExcludedGoalIds)
    if (!replacement) continue
    if (replacement.kind === 'structure') {
      replacementSortGoalIdByStructureId.set(replacement.id, placement.oldClusterGoalId)
    }
    parent.children.push(replacement)
    parent.children.sort((left, right) => {
      const sortGoalId = (node: CompositionNode): string => {
        if (node.kind === 'goalEntry' || node.kind === 'canonicalSubtree') return node.goalId
        if (node.kind === 'structure') {
          return replacementSortGoalIdByStructureId.get(node.id) ?? node.id
        }
        return node.landscapeId
      }
      return compareGoalIdsByTitle(sortGoalId(left), sortGoalId(right), goalById)
    })
  }

  const expectedAfterAtomicGoalIds = new Set(beforeAtomicGoalIds)
  removeGoalIds.forEach((goalId) => expectedAfterAtomicGoalIds.delete(goalId))
  template.placements.forEach((placement) => {
    const replacement = filterLayoutNodeByExcludedGoals(placement.replacementNode, effectiveExcludedGoalIds)
    if (!replacement) return
    collectAtomicGoalIdsFromNodes([replacement])
      .forEach((goalId) => expectedAfterAtomicGoalIds.add(goalId))
  })
  const afterAtomicGoalIds = collectAtomicGoalIdsFromNodes([transformed])
  const missing = [...expectedAfterAtomicGoalIds].filter((goalId) => !afterAtomicGoalIds.has(goalId))
  const unexpected = [...afterAtomicGoalIds].filter((goalId) => !expectedAfterAtomicGoalIds.has(goalId))
  if (missing.length > 0 || unexpected.length > 0) {
    throw new Error(
      `${templateFileName}: split layout changed the atomic target set; missing=${missing.join(',') || '-'} unexpected=${unexpected.join(',') || '-'}`,
    )
  }
  for (const placement of template.placements) {
    for (const goalId of placement.preservedReusedGoalIds ?? []) {
      if (removeGoalIds.has(goalId)) {
        throw new Error(`${templateFileName}: preserved reused goal ${goalId} is also scheduled for removal`)
      }
      if (effectiveExcludedGoalIds.has(goalId)) continue
      if (!beforeAtomicGoalIds.has(goalId) || !afterAtomicGoalIds.has(goalId)) {
        throw new Error(`${templateFileName}: preserved reused goal ${goalId} did not remain visible`)
      }
    }
  }

  const prerequisiteOnlyGoalIds = template.prerequisiteOnlyGoalIds ?? []
  if (new Set(prerequisiteOnlyGoalIds).size !== prerequisiteOnlyGoalIds.length) {
    throw new Error(`${templateFileName}: duplicate prerequisite-only goal ID`)
  }
  for (const goalId of prerequisiteOnlyGoalIds) {
    const goal = goalById.get(goalId)
    if (!goal) {
      throw new Error(`${templateFileName}: missing prerequisite-only canonical goal ${goalId}`)
    }
    if ((goal.contains?.length ?? 0) > 0) {
      throw new Error(`${templateFileName}: prerequisite-only goal ${goalId} is not atomic`)
    }
    if (!beforeAtomicGoalIds.has(goalId)) {
      throw new Error(`${templateFileName}: prerequisite-only goal ${goalId} was not in the original target set`)
    }
    if (afterAtomicGoalIds.has(goalId)) {
      throw new Error(`${templateFileName}: prerequisite-only goal ${goalId} remained in the target set`)
    }
    const requiringTargetGoalIds = [...afterAtomicGoalIds]
      .filter((targetGoalId) => (goalById.get(targetGoalId)?.requires ?? []).includes(goalId))
    if (requiringTargetGoalIds.length === 0) {
      throw new Error(`${templateFileName}: prerequisite-only goal ${goalId} is not required by a retained target`)
    }
  }
  transformed.children.splice(
    1,
    0,
    ...prerequisiteOnlyGoalIds.map((goalId): CompositionNode => ({
      kind: 'goalEntry',
      goalId,
      projectionRole: 'prerequisiteOnly',
    })),
  )
  return transformed
}

const heBucketForCanonicalYear = (durationModel: DurationModel, year: string): string | null => {
  if (durationModel === 'G8' && year === '10') return '9'
  return yearLabelsByDuration[durationModel].includes(year) ? year : null
}

const createYearNode = (durationModel: DurationModel, year: string, goalIds: string[]): CompositionNode | null => {
  if (goalIds.length === 0) return null
  return {
    kind: 'structure',
    id: `j${year}-${durationModel.toLowerCase()}`,
    label: `Jahrgangsstufe ${year}`,
    children: [
      {
        kind: 'structure',
        id: `j${year}-${durationModel.toLowerCase()}-kompetenzen`,
        label: 'Weitere Kompetenzen',
        children: goalIds.map(createGoalEntry),
      },
      createSek1ExamFolderEntry(year),
    ],
  }
}

const createSek1Node = (durationModel: DurationModel, excludedGoalIds: Set<string> = new Set()): CompositionNode => {
  const templateFileName = `de-he-seki-${durationModel.toLowerCase()}.view.json`
  const effectiveExcludedGoalIds = new Set([
    ...excludedGoalIds,
    ...(splitLayoutTemplateByFileName.get(templateFileName)?.excludedGoalIds ?? []),
  ])
  const routeContext = reviewedLayoutRouteContext(templateFileName, effectiveExcludedGoalIds)
  const initialBuckets = assignPrimaryGradeBuckets(durationModel, effectiveExcludedGoalIds)
  const assignedGoalIds = new Set(Object.values(initialBuckets).flat())
  const extraGoalIds = baseSek1SupplementIds.filter((goalId) => {
    if (!isGoalApplicableToJurisdiction(goalId, 'DE-HE')) return false
    if (effectiveExcludedGoalIds.has(goalId)) return false
    if (assignedGoalIds.has(goalId)) return false
    const evidenceDurations = evidenceDurationsByAtomicId.get(goalId)
    return !evidenceDurations || evidenceDurations.has(durationModel)
  })
  const buckets = completeSek1RouteBuckets({
    jurisdiction: 'DE-HE',
    durationModel,
    buckets: initialBuckets,
    supplementGoalIds: extraGoalIds,
    additionalTargetGoalIds: routeContext.additionalTargetGoalIds,
    routeSeedGoalIds: [
      ...routeContext.replacementTargetGoalIds,
      ...legacyExamRouteSeedGoalIds('DE-HE', yearLabelsByDuration[durationModel]),
    ],
    excludedGoalIds: effectiveExcludedGoalIds,
    blockedPrerequisiteGoalIds: routeContext.blockedPrerequisiteGoalIds,
    bucketForCanonicalYear: (year) => heBucketForCanonicalYear(durationModel, year),
  })

  const children: CompositionNode[] = [
    createCanonicalSubtree(SEK1_MOTIVATION_GOAL_ID),
    ...yearLabelsByDuration[durationModel]
      .map((year) => createYearNode(durationModel, year, buckets[year] ?? []))
      .filter((node): node is CompositionNode => node !== null),
    ...(extraGoalIds.length > 0
      ? [{
          kind: 'structure' as const,
          id: `sek1-${durationModel.toLowerCase()}-weitere-lehrplanbelegte-ziele`,
          label: 'Weitere lehrplanbelegte Sek-I-Ziele',
          children: sortGoalIdsByTitle(extraGoalIds, goalById).map(createGoalEntry),
        }]
      : []),
    ...createSek1CommonTail(),
  ]

  const sek1Node: CompositionNode = {
    kind: 'structure',
    id: `sek1-${durationModel.toLowerCase()}`,
    label: 'Sekundarstufe I',
    children,
  }
  return applyReviewedSplitLayout(
    sek1Node,
    templateFileName,
    effectiveExcludedGoalIds,
  )
}

const createSek1View = (durationModel: DurationModel): CompositionView => ({
  viewId: `de-he-gym-seki-math-${durationModel.toLowerCase()}`,
  landscapeId: CANONICAL_MATH_LANDSCAPE_ID,
  scope: {
    jurisdiction: 'DE-HE',
    schoolForm: 'Gymnasium',
    stage: 'SekI',
    durationModel,
  },
  rootNodes: [createSek1Node(durationModel)],
})

const createCrossStageView = (
  baseView: CompositionView,
  courseProfile: 'GK' | 'LK',
  durationModel: DurationModel,
): CompositionView => {
  const view = clone(baseView)
  view.viewId = `de-he-gym-math-${courseProfile.toLowerCase()}-${durationModel.toLowerCase()}`
  view.scope = {
    ...view.scope,
    durationModel,
  }

  const replacement = createSek1Node(durationModel)
  const replaced = replaceStructureById(view.rootNodes, 'sek1', replacement)
  if (!replaced.replaced) {
    throw new Error(`Could not replace Sek-I structure in ${baseView.viewId}`)
  }

  const withoutLowerSupplements = relabelStructureById(
    removeStructureById(replaced.nodes, 'he-source-extraction-supplements-seki'),
    'he-source-extraction-supplements',
    'Analytische Geometrie und Anwendungen',
  )
  const crossStageReservedGoalIds = collectExpandedReferencedGoalIds(
    removeStructureById(withoutLowerSupplements, `sek1-${durationModel.toLowerCase()}`),
  )
  const scopedReplacement = createSek1Node(durationModel, crossStageReservedGoalIds)
  const scopedReplaced = replaceStructureById(withoutLowerSupplements, `sek1-${durationModel.toLowerCase()}`, scopedReplacement)
  if (!scopedReplaced.replaced) {
    throw new Error(`Could not apply scoped Sek-I replacement in ${baseView.viewId}`)
  }

  view.rootNodes = scopedReplaced.nodes
  return view
}

const rpStages = ['orientierungsstufe', 'klasse7-8', 'klasse9-10-msa'] as const
type RpStage = typeof rpStages[number]

const rpStageLabelsByDuration: Record<DurationModel, Record<RpStage, string>> = {
  G8: {
    orientierungsstufe: 'Orientierungsstufe 5/6',
    'klasse7-8': 'Klassenstufen 7/8',
    'klasse9-10-msa': 'Klassenstufe 9 (G8)',
  },
  G9: {
    orientierungsstufe: 'Orientierungsstufe 5/6',
    'klasse7-8': 'Klassenstufen 7/8',
    'klasse9-10-msa': 'Klassenstufen 9/10 (G9)',
  },
}

const isRpStage = (value: string | null): value is RpStage =>
  rpStages.some((stage) => stage === value)

const rpRawBuckets = Object.fromEntries(
  rpStages.map((stage) => [stage, new Set<string>()]),
) as Record<RpStage, Set<string>>
const rpUngradedSourceAtomicIds = new Set<string>()

for (const mapping of rpMappingReview.mappings ?? []) {
  if (!mapping.legacyGoalId || !mapping.canonicalGoalId) continue

  const sourceGoal = rpSourceGoalById.get(mapping.legacyGoalId)
  const rpStage = extractTagValue(sourceGoal?.tags, 'rpStage:')
  const target = isRpStage(rpStage) ? rpRawBuckets[rpStage] : rpUngradedSourceAtomicIds

  collectAtomicDescendantIds(mapping.canonicalGoalId).forEach((atomicGoalId) => target.add(atomicGoalId))
}

const baseRpSek1SupplementIds = Array.from(new Set([
  ...collectGoalEntriesFromStructure(baseRpGkView.rootNodes, 'rp-source-extraction-supplements-seki'),
  ...rpUngradedSourceAtomicIds,
])).filter((goalId) => !sek1ExamGoalIds.has(goalId))

const assignRpStageBuckets = (excludedGoalIds: Set<string> = new Set()) => {
  const assigned = new Set<string>()
  return Object.fromEntries(
    rpStages.map((stage) => {
      const goalIds = sortGoalIdsByTitle(rpRawBuckets[stage], goalById)
        .filter((goalId) => {
          if (excludedGoalIds.has(goalId)) return false
          if (sek1ExamGoalIds.has(goalId)) return false
          if (assigned.has(goalId)) return false
          assigned.add(goalId)
          return true
        })
      return [stage, goalIds]
    }),
  ) as Record<RpStage, string[]>
}

const rpBucketForCanonicalYear = (year: string): RpStage | null => {
  if (year === '5' || year === '6') return 'orientierungsstufe'
  if (year === '7' || year === '8') return 'klasse7-8'
  if (year === '9' || year === '10') return 'klasse9-10-msa'
  return null
}

const createRpStageNode = (
  durationModel: DurationModel,
  rpStage: RpStage,
  goalIds: string[],
): CompositionNode | null => {
  if (goalIds.length === 0) return null
  return {
    kind: 'structure',
    id: `rp-${rpStage}-${durationModel.toLowerCase()}`,
    label: rpStageLabelsByDuration[durationModel][rpStage],
    children: [
      {
        kind: 'structure',
        id: `rp-${rpStage}-${durationModel.toLowerCase()}-kompetenzen`,
        label: 'Lehrplanbelegte Kompetenzen',
        children: goalIds.map(createGoalEntry),
      },
      ...(
        rpStage === 'orientierungsstufe'
          ? ['5', '6']
          : rpStage === 'klasse7-8'
            ? ['7', '8']
            : durationModel === 'G8'
              ? ['9']
              : ['9', '10']
      ).map(createSek1ExamFolderEntry),
    ],
  }
}

const createRpSek1Node = (
  durationModel: DurationModel,
  excludedGoalIds: Set<string> = new Set(),
): CompositionNode => {
  const templateFileName = `de-rp-seki-${durationModel.toLowerCase()}.view.json`
  const sek1ExcludedGoalIds = new Set([
    ...excludedGoalIds,
    Q4_CATERER_ASSESSMENT_GOAL_ID,
    ...(splitLayoutTemplateByFileName.get(templateFileName)?.excludedGoalIds ?? []),
  ])
  const routeContext = reviewedLayoutRouteContext(templateFileName, sek1ExcludedGoalIds)
  const initialBuckets = assignRpStageBuckets(sek1ExcludedGoalIds)
  const assignedGoalIds = new Set(Object.values(initialBuckets).flat())
  const supplementGoalIds = sortGoalIdsByTitle(baseRpSek1SupplementIds, goalById)
    .filter((goalId) => isGoalApplicableToJurisdiction(goalId, 'DE-RP')
      && !sek1ExcludedGoalIds.has(goalId) && !assignedGoalIds.has(goalId))
  const buckets = completeSek1RouteBuckets({
    jurisdiction: 'DE-RP',
    durationModel,
    buckets: initialBuckets,
    supplementGoalIds,
    additionalTargetGoalIds: routeContext.additionalTargetGoalIds,
    routeSeedGoalIds: [
      ...routeContext.replacementTargetGoalIds,
      ...legacyExamRouteSeedGoalIds('DE-RP', yearLabelsByDuration[durationModel]),
    ],
    excludedGoalIds: sek1ExcludedGoalIds,
    blockedPrerequisiteGoalIds: routeContext.blockedPrerequisiteGoalIds,
    bucketForCanonicalYear: rpBucketForCanonicalYear,
  })

  const children: CompositionNode[] = [
    createCanonicalSubtree(SEK1_MOTIVATION_GOAL_ID),
    ...rpStages
      .map((rpStage) => createRpStageNode(durationModel, rpStage, buckets[rpStage]))
      .filter((node): node is CompositionNode => node !== null),
    ...(supplementGoalIds.length > 0
      ? [{
          kind: 'structure' as const,
          id: `rp-sek1-${durationModel.toLowerCase()}-prozesskompetenzen`,
          label: 'Übergreifende Prozesskompetenzen',
          children: supplementGoalIds.map(createGoalEntry),
        }]
      : []),
    ...createSek1CommonTail(),
  ]

  const sek1Node: CompositionNode = {
    kind: 'structure',
    id: `rp-sek1-${durationModel.toLowerCase()}`,
    label: 'Sekundarstufe I',
    children,
  }
  return applyReviewedSplitLayout(
    sek1Node,
    templateFileName,
    sek1ExcludedGoalIds,
  )
}

const createRpSek1View = (durationModel: DurationModel): CompositionView => ({
  viewId: `de-rp-gym-seki-math-${durationModel.toLowerCase()}`,
  landscapeId: CANONICAL_MATH_LANDSCAPE_ID,
  scope: {
    jurisdiction: 'DE-RP',
    schoolForm: 'Gymnasium',
    stage: 'SekI',
    durationModel,
  },
  rootNodes: [createRpSek1Node(durationModel)],
})

const createRpCrossStageView = (
  baseView: CompositionView,
  courseProfile: 'GK' | 'LK',
  durationModel: DurationModel,
): CompositionView => {
  const view = clone(baseView)
  view.viewId = `de-rp-gym-math-${courseProfile.toLowerCase()}-${durationModel.toLowerCase()}`
  view.scope = {
    ...view.scope,
    durationModel,
  }

  const replacement = createRpSek1Node(durationModel)
  const replaced = replaceStructureById(view.rootNodes, 'sek1', replacement)
  if (!replaced.replaced) {
    throw new Error(`Could not replace Sek-I structure in ${baseView.viewId}`)
  }

  const withoutLowerSupplements = removeStructureById(replaced.nodes, 'rp-source-extraction-supplements-seki')
  const crossStageReservedGoalIds = collectExpandedReferencedGoalIds(
    removeStructureById(withoutLowerSupplements, `rp-sek1-${durationModel.toLowerCase()}`),
  )
  const scopedReplacement = createRpSek1Node(durationModel, crossStageReservedGoalIds)
  const scopedReplaced = replaceStructureById(withoutLowerSupplements, `rp-sek1-${durationModel.toLowerCase()}`, scopedReplacement)
  if (!scopedReplaced.replaced) {
    throw new Error(`Could not apply scoped RP Sek-I replacement in ${baseView.viewId}`)
  }

  view.rootNodes = scopedReplaced.nodes
  return view
}

const shBands = ['jg5-6', 'jg7-9', 'jg10'] as const
type ShBand = typeof shBands[number]

const shBandLabelsByDuration: Record<DurationModel, Record<ShBand, string>> = {
  G8: {
    'jg5-6': 'Jahrgangsband 5/6',
    'jg7-9': 'Jahrgangsband 6/7/8 (G8)',
    jg10: 'Jahrgangsstufe 9 (G8)',
  },
  G9: {
    'jg5-6': 'Jahrgangsband 5/6',
    'jg7-9': 'Jahrgangsband 7/8/9',
    jg10: 'Jahrgangsstufe 10',
  },
}

const getShBand = (sourceGoalId: string): ShBand | null => {
  const sourceGoal = shSourceGoalById.get(sourceGoalId)
  const tags = sourceGoal?.tags ?? []
  if (tags.includes('Jg5-6') || sourceGoalId.includes('jg5-6')) return 'jg5-6'
  if (tags.includes('Jg7-9') || sourceGoalId.includes('jg7-9')) return 'jg7-9'
  if (tags.includes('Jg10') || sourceGoalId.includes('jg10')) return 'jg10'
  return null
}

const shRawBuckets = Object.fromEntries(
  shBands.map((band) => [band, new Set<string>()]),
) as Record<ShBand, Set<string>>

for (const mapping of shMappingReview.mappings ?? []) {
  if (!mapping.legacyGoalId || !mapping.canonicalGoalId) continue
  const shBand = getShBand(mapping.legacyGoalId)
  if (!shBand) continue

  collectAtomicDescendantIds(mapping.canonicalGoalId).forEach((atomicGoalId) => {
    shRawBuckets[shBand].add(atomicGoalId)
  })
}

const assignShBandBuckets = (excludedGoalIds: Set<string> = new Set()) => {
  const assigned = new Set<string>()
  return Object.fromEntries(
    shBands.map((band) => {
      const goalIds = sortGoalIdsByTitle(shRawBuckets[band], goalById)
        .filter((goalId) => {
          if (excludedGoalIds.has(goalId)) return false
          if (sek1ExamGoalIds.has(goalId)) return false
          if (assigned.has(goalId)) return false
          assigned.add(goalId)
          return true
        })
      return [band, goalIds]
    }),
  ) as Record<ShBand, string[]>
}

const shBucketForCanonicalYear = (year: string): ShBand | null => {
  if (year === '5' || year === '6') return 'jg5-6'
  if (year === '7' || year === '8' || year === '9') return 'jg7-9'
  if (year === '10') return 'jg10'
  return null
}

const shStageWideJ6GoalIds = Array.from(new Set([
  ...collectAtomicDescendantIds(J6_REFLECTIONS_CLUSTER_ID),
  J6_NETS_GOAL_ID,
  J6_OBLIQUE_VIEW_GOAL_ID,
]))

const createShBandNode = (
  durationModel: DurationModel,
  band: ShBand,
  goalIds: string[],
): CompositionNode | null => {
  if (goalIds.length === 0) return null
  return {
    kind: 'structure',
    id: `sh-${band}-${durationModel.toLowerCase()}`,
    label: shBandLabelsByDuration[durationModel][band],
    children: [
      {
        kind: 'structure',
        id: `sh-${band}-${durationModel.toLowerCase()}-kompetenzen`,
        label: 'Lehrplanbelegte Kompetenzen',
        children: goalIds.map(createGoalEntry),
      },
      ...(
        band === 'jg5-6'
          ? ['5', '6']
          : band === 'jg7-9'
            ? durationModel === 'G8'
              ? ['7', '8']
              : ['7', '8', '9']
            : durationModel === 'G8'
              ? ['9']
              : ['10']
      ).map(createSek1ExamFolderEntry),
    ],
  }
}

const createShStageWideJ6GeometryNode = (durationModel: DurationModel): CompositionNode => ({
  kind: 'structure',
  id: `sh-stage-wide-j6-geometry-${durationModel.toLowerCase()}`,
  label: 'Stufenübergreifend lehrplanbelegte Raum-und-Form-Kompetenzen',
  children: [
    createCanonicalSubtree(J6_REFLECTIONS_CLUSTER_ID),
    createGoalEntry(J6_NETS_GOAL_ID),
    createGoalEntry(J6_OBLIQUE_VIEW_GOAL_ID),
  ],
})

const createShSek1Node = (
  durationModel: DurationModel,
  excludedGoalIds: Set<string> = new Set(),
): CompositionNode => {
  const templateFileName = `de-sh-seki-${durationModel.toLowerCase()}.view.json`
  const effectiveExcludedGoalIds = new Set([
    ...excludedGoalIds,
    ...(splitLayoutTemplateByFileName.get(templateFileName)?.excludedGoalIds ?? []),
  ])
  const routeContext = reviewedLayoutRouteContext(templateFileName, effectiveExcludedGoalIds)
  const buckets = completeSek1RouteBuckets({
    jurisdiction: 'DE-SH',
    durationModel,
    buckets: assignShBandBuckets(effectiveExcludedGoalIds),
    supplementGoalIds: shStageWideJ6GoalIds,
    additionalTargetGoalIds: routeContext.additionalTargetGoalIds,
    routeSeedGoalIds: [
      ...routeContext.replacementTargetGoalIds,
      ...legacyExamRouteSeedGoalIds('DE-SH', yearLabelsByDuration[durationModel]),
    ],
    excludedGoalIds: effectiveExcludedGoalIds,
    blockedPrerequisiteGoalIds: routeContext.blockedPrerequisiteGoalIds,
    bucketForCanonicalYear: shBucketForCanonicalYear,
  })
  const sek1Node: CompositionNode = {
    kind: 'structure',
    id: `sh-sek1-${durationModel.toLowerCase()}`,
    label: 'Sekundarstufe I',
    children: [
      createCanonicalSubtree(SEK1_MOTIVATION_GOAL_ID),
      createShStageWideJ6GeometryNode(durationModel),
      ...shBands
        .map((band) => createShBandNode(durationModel, band, buckets[band]))
        .filter((node): node is CompositionNode => node !== null),
      ...createSek1CommonTail(),
    ],
  }
  return applyReviewedSplitLayout(
    sek1Node,
    templateFileName,
    effectiveExcludedGoalIds,
  )
}

const createShSek1View = (durationModel: DurationModel): CompositionView => ({
  viewId: `de-sh-gym-seki-math-${durationModel.toLowerCase()}`,
  landscapeId: CANONICAL_MATH_LANDSCAPE_ID,
  scope: {
    jurisdiction: 'DE-SH',
    schoolForm: 'Gymnasium',
    stage: 'SekI',
    durationModel,
  },
  rootNodes: [createShSek1Node(durationModel)],
})

const createShCrossStageView = (
  baseView: CompositionView,
  courseProfile: 'GK' | 'LK',
  durationModel: DurationModel,
): CompositionView => {
  const view = clone(baseView)
  view.viewId = `de-sh-gym-math-${courseProfile.toLowerCase()}-${durationModel.toLowerCase()}`
  view.scope = {
    ...view.scope,
    durationModel,
  }

  const replacement = createShSek1Node(durationModel)
  const replaced = replaceStructureById(view.rootNodes, 'sek1', replacement)
  if (!replaced.replaced) {
    throw new Error(`Could not replace Sek-I structure in ${baseView.viewId}`)
  }

  const crossStageReservedGoalIds = collectExpandedReferencedGoalIds(
    removeStructureById(replaced.nodes, `sh-sek1-${durationModel.toLowerCase()}`),
  )
  const scopedReplacement = createShSek1Node(durationModel, crossStageReservedGoalIds)
  const scopedReplaced = replaceStructureById(replaced.nodes, `sh-sek1-${durationModel.toLowerCase()}`, scopedReplacement)
  if (!scopedReplaced.replaced) {
    throw new Error(`Could not apply scoped SH Sek-I replacement in ${baseView.viewId}`)
  }

  view.rootNodes = scopedReplaced.nodes
  return view
}

const findStructureById = (nodes: CompositionNode[], structureId: string): CompositionNode | null => {
  for (const node of nodes) {
    if (node.kind !== 'structure') continue
    if (node.id === structureId) return node
    const childMatch = findStructureById(node.children, structureId)
    if (childMatch) return childMatch
  }
  return null
}

const collectProjectedTargetGoalIds = (
  nodes: CompositionNode[],
  jurisdiction?: string,
): Set<string> => {
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(nodes, goalById)
  return new Set(
    [...targetGoalIds]
      .filter((goalId) => !jurisdiction || isGoalApplicableToJurisdiction(goalId, jurisdiction)),
  )
}

const sek1StructureIdForView = (view: CompositionView): string | null => {
  const durationModel = view.scope.durationModel as DurationModel
  if (view.scope.jurisdiction === 'DE-HE') return `sek1-${durationModel.toLowerCase()}`
  if (view.scope.jurisdiction === 'DE-RP') return `rp-sek1-${durationModel.toLowerCase()}`
  if (view.scope.jurisdiction === 'DE-SH') return `sh-sek1-${durationModel.toLowerCase()}`
  return null
}

const excludedAssessmentIdsByViewId = new Map<string, string[]>()

const applyDirectPrerequisiteOnlyOverrides = (
  nodes: CompositionNode[],
  goalIds: ReadonlySet<string>,
  overriddenGoalIds: Set<string>,
): CompositionNode[] => nodes.map((node) => {
  if (node.kind === 'structure') {
    return {
      ...clone(node),
      children: applyDirectPrerequisiteOnlyOverrides(
        node.children,
        goalIds,
        overriddenGoalIds,
      ),
    }
  }
  if (
    node.kind !== 'landscapeEntry'
    && goalIds.has(node.goalId)
  ) {
    overriddenGoalIds.add(node.goalId)
    return { ...clone(node), projectionRole: 'prerequisiteOnly' }
  }
  return clone(node)
})

/** Authored atomic scope overrides also cover mapped direct entries and atoms
 * inherited from a canonical subtree, independently of split placements. */
const applyReviewedPrerequisiteOnlyOverrides = (view: CompositionView): CompositionView => {
  const templateFileName = `${view.scope.jurisdiction.toLowerCase()}-seki-${view.scope.durationModel.toLowerCase()}.view.json`
  const template = splitLayoutTemplateByFileName.get(templateFileName)
  if (!template) throw new Error(`Missing reviewed split-layout template ${templateFileName}`)
  const overrideGoalIds = new Set(template.prerequisiteOnlyOverrideGoalIds ?? [])
  if (overrideGoalIds.size === 0) return view

  const directlyOverriddenGoalIds = new Set<string>()
  const rootNodes = applyDirectPrerequisiteOnlyOverrides(view.rootNodes, overrideGoalIds, directlyOverriddenGoalIds)
  rootNodes.push(...[...overrideGoalIds]
    .filter((goalId) => !directlyOverriddenGoalIds.has(goalId))
    .map((goalId): CompositionNode => ({ kind: 'goalEntry', goalId, projectionRole: 'prerequisiteOnly' })))
  const remainingTargets = collectProjectedTargetGoalIds(rootNodes)
  const failedOverrides = [...overrideGoalIds].filter((goalId) => remainingTargets.has(goalId))
  if (failedOverrides.length > 0) {
    throw new Error(`${view.viewId}: prerequisite-only override remained a target: ${failedOverrides.join(', ')}`)
  }
  return { ...view, rootNodes }
}

const removePrerequisiteOnlyReferences = (
  nodes: CompositionNode[],
  goalIds: ReadonlySet<string>,
): CompositionNode[] => nodes.flatMap<CompositionNode>((node) => {
  if (node.kind === 'structure') {
    const children = removePrerequisiteOnlyReferences(node.children, goalIds)
    return children.length > 0 ? [{ ...node, children }] : []
  }
  if (node.kind !== 'landscapeEntry' && node.projectionRole === 'prerequisiteOnly' && goalIds.has(node.goalId)) {
    return []
  }
  return [node]
})

/**
 * Assessment nodes with applicabilityFromRequires belong to a generated view
 * only when every direct curricular prerequisite remains a learnable target
 * after the reviewed split layout. This derives assessment visibility from
 * the authored target projection without promoting a deliberately excluded
 * source-unsupported atom back into the curriculum.
 */
const filterAssessmentsWithoutTargetPrerequisites = (view: CompositionView): CompositionView => {
  const structureId = sek1StructureIdForView(view)
  if (!structureId) throw new Error(`Unsupported generated Mathematics jurisdiction ${view.scope.jurisdiction}`)
  const sek1Node = findStructureById(view.rootNodes, structureId)
  if (!sek1Node || sek1Node.kind !== 'structure') {
    throw new Error(`Missing generated Sek-I structure ${structureId} in ${view.viewId}`)
  }

  const allTargetGoalIds = collectProjectedTargetGoalIds(view.rootNodes, view.scope.jurisdiction)
  const learnableCurricularAtomicGoalIds = new Set(
    [...allTargetGoalIds]
      .filter((goalId) => semanticKindByGoalId.get(goalId) === 'curricularAtomic'),
  )
  const sek1TargetGoalIds = collectProjectedTargetGoalIds([sek1Node])
  const authoredFolderAssessmentGoalIds = new Set(
    Object.values(SEK1_EXAM_FOLDER_IDS_BY_YEAR)
      .filter((folderId) => allTargetGoalIds.has(folderId) && sek1TargetGoalIds.has(folderId))
      .flatMap((folderId) => collectAtomicDescendantIds(folderId)),
  )
  // The compiler does not filter jurisdiction. Even an inapplicable assessment
  // inherited from a shared exam folder needs an explicit non-target role.
  const assessmentGoalIds = [...new Set([...sek1TargetGoalIds, ...authoredFolderAssessmentGoalIds])]
    .filter((goalId) => {
      const goal = goalById.get(goalId)
      return goal && (goal.nodeKind === 'exam' || Boolean(goal.examData))
    })
  const derivedAssessmentGoalIds = assessmentGoalIds.filter((goalId) => (
    goalById.get(goalId)?.extendedData?.applicabilityFromRequires === true
  ))
  const unavailableAssessmentGoalIds = assessmentGoalIds
    .filter((goalId) => !isGoalApplicableToJurisdiction(goalId, view.scope.jurisdiction)
      || (goalById.get(goalId)?.extendedData?.applicabilityFromRequires === true
        && (goalById.get(goalId)?.requires ?? []).some((requiredId) => (
        semanticKindByGoalId.get(requiredId) === 'curricularAtomic'
        && !learnableCurricularAtomicGoalIds.has(requiredId)
      ))))
    .sort()
  const unavailableAssessmentGoalIdSet = new Set(unavailableAssessmentGoalIds)
  // A broader duration target projection can make a base-view exclusion stale.
  // Remove only its direct non-target override, leaving the task in its authored
  // year folder; never create a detached target or introduce another exam year.
  const templateFileName = `${view.scope.jurisdiction.toLowerCase()}-seki-${view.scope.durationModel.toLowerCase()}.view.json`
  const explicitPrerequisiteOnlyGoalIds = new Set(
    splitLayoutTemplateByFileName.get(templateFileName)?.prerequisiteOnlyOverrideGoalIds ?? [],
  )
  const restoredAssessmentGoalIds = new Set(derivedAssessmentGoalIds.filter((goalId) => (
    authoredFolderAssessmentGoalIds.has(goalId)
    && !unavailableAssessmentGoalIdSet.has(goalId)
    && !explicitPrerequisiteOnlyGoalIds.has(goalId)
    && isGoalApplicableToJurisdiction(goalId, view.scope.jurisdiction)
  )))
  const reconciledView = {
    ...view,
    rootNodes: removePrerequisiteOnlyReferences(view.rootNodes, restoredAssessmentGoalIds),
  }
  const reconciledSek1Node = findStructureById(reconciledView.rootNodes, structureId)
  if (!reconciledSek1Node || reconciledSek1Node.kind !== 'structure') {
    throw new Error(`Missing reconciled Sek-I structure ${structureId} in ${view.viewId}`)
  }

  excludedAssessmentIdsByViewId.set(view.viewId, unavailableAssessmentGoalIds)
  if (unavailableAssessmentGoalIds.length === 0) return reconciledView

  const directlyOverriddenGoalIds = new Set<string>()
  const filteredSek1Node = {
    ...clone(reconciledSek1Node),
    children: applyDirectPrerequisiteOnlyOverrides(
      reconciledSek1Node.children,
      unavailableAssessmentGoalIdSet,
      directlyOverriddenGoalIds,
    ),
  }
  filteredSek1Node.children.push(...unavailableAssessmentGoalIds
    .filter((goalId) => !directlyOverriddenGoalIds.has(goalId))
    .map((goalId): CompositionNode => ({
    kind: 'goalEntry',
    goalId,
    projectionRole: 'prerequisiteOnly',
    })))
  const replaced = replaceStructureById(reconciledView.rootNodes, structureId, filteredSek1Node)
  if (!replaced.replaced) throw new Error(`${view.viewId}: could not apply assessment visibility filter`)
  const filteredView = { ...view, rootNodes: replaced.nodes }
  const stillTargetAssessmentGoalIds = unavailableAssessmentGoalIds.filter((goalId) => (
    collectProjectedTargetGoalIds(filteredView.rootNodes).has(goalId)
  ))
  if (stillTargetAssessmentGoalIds.length > 0) {
    throw new Error(
      `${view.viewId}: assessment visibility override did not remove target(s) ${stillTargetAssessmentGoalIds.join(', ')}`,
    )
  }
  return filteredView
}

const assertCompleteSek1DirectRequirements = (view: CompositionView) => {
  const jurisdiction = view.scope.jurisdiction
  const structureId = sek1StructureIdForView(view)
  if (!structureId) throw new Error(`Unsupported generated Mathematics jurisdiction ${jurisdiction}`)
  const sek1Node = findStructureById(view.rootNodes, structureId)
  if (!sek1Node || sek1Node.kind !== 'structure') {
    throw new Error(`Missing generated Sek-I structure ${structureId} in ${view.viewId}`)
  }

  const allTargetGoalIds = collectProjectedTargetGoalIds(view.rootNodes, jurisdiction)
  const sek1TargetGoalIds = collectProjectedTargetGoalIds([sek1Node], jurisdiction)
  const unfilteredTargetGoalIds = collectProjectedTargetGoalIds(view.rootNodes)
  const foreignAssessmentGoalIds = [...collectProjectedTargetGoalIds([sek1Node])].filter((goalId) => {
    const goal = goalById.get(goalId)
    return unfilteredTargetGoalIds.has(goalId)
      && (goal?.nodeKind === 'exam' || Boolean(goal?.examData))
      && !isGoalApplicableToJurisdiction(goalId, jurisdiction)
  })
  if (foreignAssessmentGoalIds.length > 0) {
    throw new Error(`${view.viewId} projects inapplicable Sek-I assessments: ${foreignAssessmentGoalIds.join(', ')}`)
  }
  const missingEdges: string[] = []
  sek1TargetGoalIds.forEach((goalId) => {
    if (!isCanonicalSek1AtomicGoal(goalId)) return
    for (const requiredId of goalById.get(goalId)?.requires ?? []) {
      if (!allTargetGoalIds.has(requiredId)) missingEdges.push(`${goalId}->${requiredId}`)
    }
  })
  if (missingEdges.length > 0) {
    throw new Error(
      `${view.viewId} omits direct target prerequisite(s): ${missingEdges.join(', ')}`,
    )
  }
}

const unfilteredGeneratedViews = new Map<string, CompositionView>([
  ['de-he-seki-g8.view.json', createSek1View('G8')],
  ['de-he-seki-g9.view.json', createSek1View('G9')],
  ['de-he-gk-g8.view.json', createCrossStageView(baseGkView, 'GK', 'G8')],
  ['de-he-gk-g9.view.json', createCrossStageView(baseGkView, 'GK', 'G9')],
  ['de-he-lk-g8.view.json', createCrossStageView(baseLkView, 'LK', 'G8')],
  ['de-he-lk-g9.view.json', createCrossStageView(baseLkView, 'LK', 'G9')],
  ['de-rp-seki-g8.view.json', createRpSek1View('G8')],
  ['de-rp-seki-g9.view.json', createRpSek1View('G9')],
  ['de-rp-gk-g8.view.json', createRpCrossStageView(baseRpGkView, 'GK', 'G8')],
  ['de-rp-gk-g9.view.json', createRpCrossStageView(baseRpGkView, 'GK', 'G9')],
  ['de-rp-lk-g8.view.json', createRpCrossStageView(baseRpLkView, 'LK', 'G8')],
  ['de-rp-lk-g9.view.json', createRpCrossStageView(baseRpLkView, 'LK', 'G9')],
  ['de-sh-seki-g8.view.json', createShSek1View('G8')],
  ['de-sh-seki-g9.view.json', createShSek1View('G9')],
  ['de-sh-gk-g8.view.json', createShCrossStageView(baseShGkView, 'GK', 'G8')],
  ['de-sh-gk-g9.view.json', createShCrossStageView(baseShGkView, 'GK', 'G9')],
  ['de-sh-lk-g8.view.json', createShCrossStageView(baseShLkView, 'LK', 'G8')],
  ['de-sh-lk-g9.view.json', createShCrossStageView(baseShLkView, 'LK', 'G9')],
])
/** Keep the reviewed prism folder in the printed tree after its former single
 * goal was split into separate volume and surface-area atoms. Both atoms must
 * remain direct siblings at one placement, so this cannot silently alter the
 * generated target set. */
const restoreRightPrismFolder = (view: CompositionView): CompositionView => {
  const childGoalIds = goalById.get(RIGHT_PRISM_CLUSTER_GOAL_ID)?.contains ?? []
  if (childGoalIds.length !== 2) {
    throw new Error('The reviewed right-prism folder must have exactly two canonical children')
  }
  let replacements = 0
  const visit = (node: CompositionNode): CompositionNode => {
    if (node.kind !== 'structure') return clone(node)
    const children = node.children.map(visit)
    const childIndices = childGoalIds.map((goalId) => children.findIndex((child) => (
      child.kind === 'goalEntry' && child.goalId === goalId && child.projectionRole !== 'prerequisiteOnly'
    )))
    if (childIndices.some((index) => index < 0)) return { ...clone(node), children }
    if (childIndices[0] === childIndices[1]) {
      throw new Error(`${view.viewId}: right-prism child references are not distinct`)
    }
    replacements += 1
    const insertionIndex = Math.max(...childIndices) - 1
    const remaining = children.filter((_child, index) => !childIndices.includes(index))
    remaining.splice(insertionIndex, 0, createCanonicalSubtree(RIGHT_PRISM_CLUSTER_GOAL_ID))
    return { ...clone(node), children: remaining }
  }
  const rootNodes = view.rootNodes.map(visit)
  if (replacements !== 1) {
    throw new Error(`${view.viewId}: expected one reviewed right-prism placement, found ${replacements}`)
  }
  return { ...view, rootNodes }
}

/** Standalone Sek-I views retain these authored out-of-stage references solely
 * for prerequisite checks. They do not enter the learner's target set. */
const restoreSek1ExternalPrerequisites = (view: CompositionView): CompositionView => {
  if (view.scope.stage !== 'SekI') return view
  for (const goalId of SEK1_EXTERNAL_PREREQUISITE_GOAL_IDS) {
    if (!goalById.has(goalId)) throw new Error(`Missing canonical Sek-I external prerequisite ${goalId}`)
  }
  return {
    ...view,
    rootNodes: [
      ...SEK1_EXTERNAL_PREREQUISITE_GOAL_IDS.map((goalId): CompositionNode => ({
        kind: 'goalEntry', goalId, projectionRole: 'prerequisiteOnly',
      })),
      ...view.rootNodes,
    ],
  }
}

const generatedViews = new Map(
  [...unfilteredGeneratedViews].map(([fileName, view]) => [
    fileName,
    restoreSek1ExternalPrerequisites(restoreRightPrismFolder(filterAssessmentsWithoutTargetPrerequisites(
      applyReviewedPrerequisiteOnlyOverrides(view),
    ))),
  ]),
)

const serialize = (view: CompositionView) => `${JSON.stringify(view, null, 2)}\n`
const canonicalAuthoringLandscape = normalizeCanonicalLandscape(canonicalMath)
const currentCanonicalAuthoringLandscape = normalizeCanonicalLandscape(canonicalMathWithPlanarVectors)
// The final check compares the normalized view with the live catalog: a goal added to a canonical
// subtree after the replayed predecessor (extremum package 1) is expected wherever that subtree is.
const currentGoalById = new Map(
  (canonicalMathWithPlanarVectors.goals ?? []).flatMap((goal) => goal.id ? [[goal.id, goal]] as const : []),
)
const applicableIn = (goals: ReadonlyMap<string, LearningGoal>, goalId: string, jurisdiction: string): boolean => {
  const jurisdictions = goals.get(goalId)?.applicability?.jurisdiction
  return !jurisdictions || jurisdictions.includes(jurisdiction)
}
const collectCompiledAtomicGoalIds = (
  nodes: CompiledCompositionPreviewNode[],
  jurisdiction?: string,
  goals: ReadonlyMap<string, LearningGoal> = goalById,
): Set<string> => {
  const result = new Set<string>()
  const visit = (node: CompiledCompositionPreviewNode) => {
    if (
      node.kind === 'goal'
      && node.sourceGoalId
      && (goals.get(node.sourceGoalId)?.contains?.length ?? 0) === 0
      && (!jurisdiction || applicableIn(goals, node.sourceGoalId, jurisdiction))
    ) result.add(node.sourceGoalId)
    node.children.forEach(visit)
  }
  nodes.forEach(visit)
  return result
}

const assertGeneratedViewIntegrity = (
  view: CompositionView,
  landscape = canonicalAuthoringLandscape,
  goals: ReadonlyMap<string, LearningGoal> = goalById,
) => {
  const normalized = normalizeCompositionView(view)
  const result = compileCompositionView(normalized, landscape)
  const blockingCodes = new Set(['CPV-004', 'CPV-005', 'CPV-006', 'CPV-007', 'CPV-009'])
  const blockingFindings = result.findings.filter(
    (finding) => finding.severity === 'error' || blockingCodes.has(finding.code),
  )
  if (blockingFindings.length > 0) {
    throw new Error(
      `${view.viewId} fails composition compilation: ${blockingFindings.map((finding) => `${finding.code}: ${finding.message}`).join(' | ')}`,
    )
  }

  const jurisdiction = view.scope.jurisdiction
  const expectedGoalIds = new Set(
    [...collectCompositionProjectionRoleGoalIds(view.rootNodes, goals).targetGoalIds]
      .filter((goalId) => !jurisdiction || applicableIn(goals, goalId, jurisdiction))
      .filter((goalId) => (goals.get(goalId)?.contains?.length ?? 0) === 0),
  )
  const actualGoalIds = collectCompiledAtomicGoalIds(result.compiledRootNodes, jurisdiction, goals)
  const missing = [...expectedGoalIds].filter((goalId) => !actualGoalIds.has(goalId))
  const unexpected = [...actualGoalIds].filter((goalId) => !expectedGoalIds.has(goalId))
  if (missing.length > 0 || unexpected.length > 0) {
    throw new Error(
      `${view.viewId} compiled goal-set mismatch; missing=${missing.join(',') || '-'} unexpected=${unexpected.join(',') || '-'}`,
    )
  }
}

const reviewedViews = GENERATED_VIEW_PATHS.map((fileName) => {
  const ordinaryGeneratedView = generatedViews.get(fileName)
  if (!ordinaryGeneratedView) {
    throw new Error(`Missing generator output for ${fileName}`)
  }
  const generatedView = replayMathDurationStagePlacements(
    ordinaryGeneratedView, fileName, canonicalMathSha256, stagePlacementPolicy,
  )
  assertCompleteSek1DirectRequirements(generatedView)
  assertGeneratedViewIntegrity(generatedView)
  return generatedView
})
// Normalize the full batch first with its published placements, then with the live
// graph. A new prerequisite can reuse a Physics preparation. A newly split task
// belongs after its last required skill, even when its old subtree was divided.
const normalizedViews = JSON.parse(execFileSync('python3', [
  resolve(repoRoot, 'scripts/normalize_mathematics_stage_views.py'), '--duration-replay',
], { input: JSON.stringify({ views: reviewedViews, beforePathA }), encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 })) as CompositionView[]
if (normalizedViews.length !== GENERATED_VIEW_PATHS.length) throw new Error('Incomplete normalized Mathematics duration batch')

let differences = 0
for (const [viewIndex, fileName] of GENERATED_VIEW_PATHS.entries()) {
  const generatedView = normalizedViews[viewIndex]
  assertGeneratedViewIntegrity(generatedView, currentCanonicalAuthoringLandscape, currentGoalById)

  const targetPath = resolve(compositionViewDir, fileName)
  const generated = serialize(generatedView)
  const current = existsSync(targetPath) ? readFileSync(targetPath, 'utf8') : null
  const changed = current !== generated

  if (changed) {
    differences += 1
    if (shouldWrite) {
      writeFileSync(targetPath, generated)
    }
  }

  const countPrimaryEntries = (node: CompositionNode | null) =>
    node?.kind === 'structure' && node.children[0]?.kind === 'structure'
      ? node.children[0].children.length
      : 0
  const durationModel = generatedView.scope.durationModel as DurationModel
  const assignedCounts = generatedView.viewId.startsWith('de-rp-')
    ? Object.fromEntries(
        rpStages.map((rpStage) => [
          rpStage,
          countPrimaryEntries(findStructureById(generatedView.rootNodes, `rp-${rpStage}-${durationModel.toLowerCase()}`)),
        ]),
      )
    : generatedView.viewId.startsWith('de-sh-')
      ? Object.fromEntries(
          shBands.map((band) => [
            band,
            countPrimaryEntries(findStructureById(generatedView.rootNodes, `sh-${band}-${durationModel.toLowerCase()}`)),
          ]),
        )
    : Object.fromEntries(
        yearLabelsByDuration[durationModel].map((year) => [
          year,
          countPrimaryEntries(findStructureById(generatedView.rootNodes, `j${year}-${durationModel.toLowerCase()}`)),
        ]),
      )
  const filteredAssessmentIds = excludedAssessmentIdsByViewId.get(generatedView.viewId) ?? []
  console.log(
    `${changed ? 'changed' : 'ok'} ${fileName} ${JSON.stringify(assignedCounts)} `
    + `filteredAssessments=${filteredAssessmentIds.length}`,
  )
}

if (shouldCheck && differences > 0) {
  console.error(`${differences} generated Mathematik G8/G9 composition view file(s) are not up to date. Run npm run generate:math-duration-composition-views.`)
  process.exitCode = 1
}

if (!shouldCheck && !shouldWrite) {
  console.log('Dry run only. Use --write to update generated views or --check to enforce reproducibility.')
}
