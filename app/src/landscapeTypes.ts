import type { CatalogLearningUnitDeclaration } from './utils/catalogLearningUnits'

export type DemandLevel = 'AB1' | 'AB2' | 'AB3'

export type SemanticKind =
  | 'curricularAtomic'
  | 'curricularArea'
  | 'programStructure'
  | 'practiceAssessment'
  | 'memory'
  | 'orientation'
  | 'runtimeSupport'

export type ProgramUnitKind =
  | 'program'
  | 'stage'
  | 'year'
  | 'phase'
  | 'semester'
  | 'module'
  | 'track'
  | 'exam'
  /** A learning unit: owns atomic goals through placements of relation `own`. */
  | 'learningUnit'

/** Reviewed evidence that an own assessment of a learning unit really tests own goals of that unit (rule R2). */
export interface LearningUnitCoverageReview {
  /** An own assessment of the unit; at most one review per assessment. */
  assessmentGoalId: string
  goalIds: string[]
  /** Repository-relative path of the review record. */
  reference: string
  /** Canonical `sha256:` hash of the assessment's `{taskContent, solutionContent}` at review time. */
  taskRevision: string
  /** Canonical `sha256:` hash of the assessment's `scoring` object at review time. */
  rubricRevision: string
}

export interface ProgramUnit {
  id: string
  kind: ProgramUnitKind
  label: string
  shortLabel?: string
  order?: number
  /** For a learning unit: the learning unit that requires it as a child. */
  parentUnitId?: string
  /** Learning units only: the sibling learning units this unit comes after (B9: order only, no prerequisite or lock). */
  after?: string[]
  /** Learning units only: English title. */
  labelEn?: string
  /** Learning units only: what learners can do independently afterwards and why it matters. */
  promise?: string
  promiseEn?: string
  /** Learning units only: dated revision of the unit definition, `YYYY-MM-DD-vN`. */
  revision?: string
  /** Learning units only: reviewed coverage of the unit's own assessments. */
  coverageReviews?: LearningUnitCoverageReview[]
}

export interface GoalPlacementContext {
  schoolForm?: string
  stage?: string
  jurisdiction?: string
  durationModel?: string
  courseProfile?: string
  [key: string]: string | undefined
}

export interface GoalPlacement {
  goalId: string
  unitId: string
  /** `own`: a learning unit directly owns an atomic goal; such a placement carries no context. */
  relation: 'primary' | 'secondary' | 'assessed' | 'own'
  context?: GoalPlacementContext
}

export interface CompetencyCatalogEntry {
  id: string
  label: string
  dimension: string
}

export interface DimensionTags {
  framework: string
  demandLevel: DemandLevel
  processCompetencies: string[]
  guidingIdeas: string[]
  phase: string
  area?: string
  topicCode?: string
}


export interface LandscapeFilter {
  id: string
  label: string
}

export interface ExamData {
  /**
   * Optional release gate for learner-facing hard exam mode.
   * Missing means legacy data; explicit non-released statuses block hard-check use.
   */
  reviewStatus?: 'draft' | 'needs_review' | 'released' | string
  /** Optional human review rationale carried by the release package. */
  reviewNote?: string
  /** Canonical goal IDs covered by this assessment package. */
  coveredGoalIds?: string[]
  /** Human-readable or canonical strand labels covered by this assessment package. */
  coveredStrands?: string[]
  /** Demand levels covered by the assessment package, e.g. AB1/AB2/AB3. */
  demandLevels?: string[]
  /** Optional source artifact path for reviewed authored exam packages. */
  sourceArtifactPath?: string
  taskContent: string
  taskContentEn?: string
  solutionContent: string
  solutionContentEn?: string
  scoring: {
    maxPoints: number
    passingPoints: number
    steps: Array<{
      id: string
      points: number
      description: string
      /** Optional authored English text of the step; the coach of an English session reads it. */
      descriptionEn?: string
    }>
  }
}

export interface ResourceLink {
  type: string
  title: string
  url: string
  resourceType?: string
  provider?: string
  sections?: string[]
  description?: string
  lang?: string
  license?: string
  skillpilotId?: string
  role?: string
  altText?: string
  reviewStatus?: string
  /** Optional authored English title; replaces `title` in English (like `titleEn` of a goal). */
  titleEn?: string
  /** Optional authored English description. */
  descriptionEn?: string
  /** Optional authored English alternative text of an image. */
  altTextEn?: string
  /** Images only: the English edition of the file. */
  urlEn?: string
  /** Images only: the English file's own review status; without a curated one the main file is shown. */
  reviewStatusEn?: string
}

export interface ExperimentData {
  title: string
  description: string
  equipment: string[]
}

export interface ReleaseMetadata {
  examYear: number
  kind: 'offer' | 'master'
  courseLevel: 'GK' | 'LK'
  status: 'draft' | 'released'
}

export type ApplicabilityMap = Record<string, string[]>

export interface LearningGoal {
  /** Original goal id (KC-oriented, may be German). */
  id: string
  /** Short, ASCII-only key that is stable across languages and UIs. Optional in older landscape files. */
  shortKey?: string
  /** Localized title shown to learners (German in the current landscape). */
  title: string
  /** Localized description, typically “Die lernende Person kann …”. */
  description: string
  /** Optional in older landscape files; runtime derives a fallback from tags/courseLevel. */
  core?: boolean
  weight: number
  tags?: string[]
  dimensionTags: DimensionTags
  courseLevel?: string
  themenfeld?: string
  leitideen?: string[]
  kompetenzen?: string[]
  phase?: string
  semanticAtomic?: boolean
  semanticKind?: SemanticKind
  requires: string[]
  contains: string[]
  examples?: string[]
  sourceRef?: string
  resourceLinks?: ResourceLink[]
  applicability?: ApplicabilityMap
  competencyRefs?: string[]
  extendedData?: Record<string, unknown>
  release?: ReleaseMetadata
  examData?: ExamData
  experimentData?: ExperimentData
  /** Explicit node type ("atomic" | "cluster"), optional for backward compatibility. */
  type?: 'atomic' | 'cluster'
  /** Explicit node kind ("exam" | "tutor" | "memory"), optional for backward compatibility. */
  nodeKind?: 'exam' | 'tutor' | 'memory'
  /**
   * A cluster of a course landscape that is a learning unit (1 December 2026). Parent, sibling order, own
   * goals, opening and name are read from the catalog (utils/catalogLearningUnits.ts); the cluster ID is the
   * unit's only ID.
   */
  learningUnit?: CatalogLearningUnitDeclaration
}

export interface SkillLandscape {
  $schema?: string
  landscapeFormatVersion?: string
  landscapeId: string
  locale: string
  /** Human-readable subject name, e.g. "Mathematik", "Physik". */
  subject?: string
  /** Kind of school or institution as the catalog states it, e.g. "U" for a university course. */
  schoolType?: string
  /** Identifier for the underlying curriculum/framework, e.g. "hessen-kc-2024-math". */
  frameworkId?: string
  title: string
  description: string
  compatibilityOnly?: boolean
  legacyHiddenByDefault?: boolean
  filters?: LandscapeFilter[]
  programUnits?: ProgramUnit[]
  goalPlacements?: GoalPlacement[]
  /** `complete` asserts that every atomic goal has exactly one owning learning unit; absent means partial. */
  learningUnitCoverage?: 'partial' | 'complete'
  /**
   * `gate`: the two-language check (`check:two-languages`) blocks this landscape when the formulas
   * of an element authored in both languages differ. Absent: the check reports only.
   */
  bilingualCheck?: 'gate'
  competencyCatalog?: CompetencyCatalogEntry[]
  /** Authoritative metadata emitted only by the learner-scoped runtime API. */
  personalCurriculumProjection?: {
    revision: 'atomic-prerequisite-learning-v1'
    rootLandscapeId: string
    scopeRevision: string
    seedAtomicGoalIds: string[]
    targetGoalIds: string[]
    requiredByPaths: Record<string, string[]>
  }
  goals: LearningGoal[]
}
