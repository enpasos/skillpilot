export type MapEntryKind = 'unit' | 'cluster' | 'motivation' | 'goal' | 'assessment' | 'memory'

export interface MapPracticeExercise {
  title: string
  prompt: string
  hint: string
  solution: string
  evidenceCriteria?: readonly string[]
}

export type GoalExercise = { landscapeId: string; goalId: string } & Record<'de' | 'en', MapPracticeExercise>

export interface UnitStudyRecommendation {
  beforeGoalId: string
  afterGoalId: string
}

export interface MapPracticeMaterial {
  schemaVersion?: 1 | 2 | 3 | 4
  guidedStudyOrder?: readonly string[]
  studyRecommendations?: readonly UnitStudyRecommendation[]
  individualAssessmentOffers?: readonly { targetGoalId: string; assessmentGoalId: string }[]
  unit: {
    landscapeId: string
    compositionNodeId: string
    viewIds: string[]
    additionalPlacements?: Readonly<Record<string, string>>
    flashcardGoalId?: string
    assessmentGoalId?: string
    /** The atomic orientation whose confirmed result opens regular study. */
    orientationGoalId?: string
  }
  intro: Record<'de' | 'en', {
    question: string
    promise: string
    scene?: string
    imageUrl?: string
    imageAlt?: string
    /** An immediate overview of this unit, never a recursive topic inventory. */
    topics?: string[]
  }>
  exercises: ({ goalId: string; requiredForRegularLearning?: boolean } & Record<'de' | 'en', MapPracticeExercise>)[]
}

/** A compact record of actual atomic demand, never a new completion contract. */
export interface LearningMapRequirement {
  requiredGoalId: string
  dependentGoalId: string
  authoredOnGoalId?: string
  inherited: boolean
  sourceGoalIds: string[]
  unresolved: boolean
}

export interface LearningMapRelation {
  source: string
  target: string
  kind: 'requirement' | 'summary' | 'unitEntry' | 'guidedStudy' | 'studyRecommendation'
  provenance: LearningMapRequirement[]
  /**
   * Unit map only. Between two child units of one unit: `declared` follows an
   * `after` (target lies after source); `derived` stems from goal demand that
   * no `after` covers yet. Between a child unit and an own goal of the board's
   * unit, on the board of a course unit: `lifted` is their order, derived from
   * the demand between their goals; `closing` is the order of a closing goal
   * after a child unit by rule alone, without demand between the two. Absent
   * for every other relation.
   */
  unitOrder?: 'declared' | 'derived' | 'lifted' | 'closing'
  /** Unit map only: demand against the declared order (Rückgriff). The source lies after the target. */
  backward?: true
}

export interface LearningMapEntry {
  id: string
  title: string
  description: string
  kind: MapEntryKind
  children?: string[]
  /** Unit map only: the big question of a declared course unit, shown above its board. */
  question?: string
  /** Unit map only: where a declared course unit stands. A block has one question and one closing task; a part
   * holds blocks, the course holds its parts. Units of the Gymnasium carry none. */
  courseLevel?: 'block' | 'part' | 'course'
  /** The authored first atomic step for guided learning on this board. */
  orientationGoalId?: string
  /** Unit map only: the order of `children` is declared (contract 1.2 `order` and nesting of learning
   * units); the layout and the goal tree follow it (`declaredChildOrderRelations`). */
  declaredChildOrder?: true
  /** Unit map only: the board of a course unit. Its relations are exactly its modelled order (the Hasse
   * diagram of `deriveBoardOrder`: declared order, lifted demand, opening first, closing goals last), the
   * opening's arrows included, so that nothing is added when the board is drawn. */
  boardOrder?: true
  guidedStudyOrder?: readonly string[]
  studyRecommendations?: readonly UnitStudyRecommendation[]
  individualAssessmentOffers?: readonly { targetGoalId: string; assessmentGoalId: string }[]
  requires: string[]
  position: { x: number; y: number }
  eyebrow?: string
  /** A view-only group with no unit contract of its own. */
  presentationGroup?: true
  /** Unit map only: an undeclared section unit that the map presents by its goal where it holds exactly one
   * (Product Owner, 21 November 2026); the subject filter reads it again. */
  presentsSingleGoalDirectly?: true
  /** Original containment groups, outermost first. A canonicalSubtree names provenance, independent of its member count. */
  sourceSections?: { id: string; title: string; kind?: 'canonicalSubtree' }[]
  /** Unit map only: landscape IDs of the subjects whose goals the entry is or contains. */
  subjects?: string[]
  /** Unit map only: a goal that the courses of two subjects teach stands on a board of each, here with the subject of
   * that course. The first place is its home, which `entryPaths` names. Every other goal has one place and no list. */
  places?: readonly { boardId: string; subject: string }[]
  /** Unit map only: a goal the prerequisite closure added from outside the plan. */
  preparation?: true
  /** Unit map only: which kind of unit (concept §3.1) a `unit` entry is; it names the unit in the map. */
  unitType?: 'unit' | 'unitWithAssessments'
}

export interface LearningMapFixture {
  rootId: string
  title: string
  entries: Record<string, LearningMapEntry>
  /** Native projections provide scope-relative inverse prerequisite edges. */
  scopeRelations?: Record<string, LearningMapRelation[]>
  /** Requirements outside a board stay context, never extra target nodes. */
  scopeContext?: Record<string, Record<string, LearningMapRequirement[]>>
  contextGoalTitles?: Record<string, string>
  entryPaths?: Record<string, string[]>
  /** Unit map only: landscape IDs of the subjects with a course of their own here. Any other subject only prepares: its goals stand in the units that need them. */
  courseIds?: readonly string[]
  /** The board the map opens on until the learner navigates, a direct child of the root: the single
   * top-level declared unit of a course. Absent, the map opens at the root. */
  startScopeId?: string
  /** Original direct demand, expanded only when the learner inspects context. */
  getRequirementContext?: (goalId: string) => LearningMapRequirement[]
}

/** Read-only projection supplied by the caller; never a persisted unit result. */
export interface LearningEntryProgress {
  total: number
  explicit: number
  implicit: number
  explicitRatio?: number
  implicitRatio?: number
  sectionTitle?: string
  waiverLabel?: string
}

export interface LearningMapCommand {
  entryId: string
  /** Monotonic explicit-reveal sequence; ordinary selections retain its value. */
  nonce: number
  /** Requested reveal target, which may precede the routed selected entryId. */
  revealEntryId?: string
}
