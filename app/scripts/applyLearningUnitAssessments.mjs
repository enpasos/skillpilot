// SPDX-License-Identifier: Apache-2.0
// Places the assessments of learning units in a canonical landscape and binds their reviewed
// coverage (unit validity rule R2).
//
// Each assessment text lives in a source file. This tool derives everything else from it and
// from the unit declarations below: the assessment goal with its ID, its place in a practice
// cluster, the semantic-kind decision, and the unit with its ownership and coverage reviews.
// An assessment that a unit no longer owns keeps its ID and stays in the catalog.
//
// Usage (from app/): node --import tsx scripts/applyLearningUnitAssessments.mjs [--write]
// Without --write the tool checks that the committed files equal what it would write.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel.ts'
import { assessmentReviewRevisions } from './lib/learningUnitContracts.ts'
import { assertLearningUnitAssessmentReview, readLearningUnitAssessmentSource } from './lib/learningUnitAssessmentSource.ts'

const root = resolve(import.meta.dirname, '../..')
const assessments = 'curricula/DE/Gymnasium/assessments'
const reviews = 'curricula/DE/Gymnasium/quality/learning-units'
const hesseE1CoverageReview = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/coverage-review.actual.json'
const hesseUnitSources = `${assessments}/physik/he-e1-e3-units-20261201-v1`
const hesseUnitRecord = `${reviews}/physics-he-e1-e3-units-20261201-v1`
const machineReview = (date, hash, reviewPath, scoring) => {
  const scoringNote = scoring.passingPoints < scoring.maxPoints
    ? 'The rubric describes how each part earns points. The backend enforces the reviewed total passing score.'
    : 'Every rubric step is required because the backend enforces only total points; the grading note inside the sample solution says what costs no points.'
  return `Machine-only content, calculation and unit coverage review, ${date}; source section SHA-256 ${hash}. ${scoringNote} Review record: ${reviewPath}. No human review, learner trial or publication claimed.`
}

// One entry per canonical landscape. A unit lists its own ordinary goals and its assessments; an
// assessment names its source section, the goals it requires directly and the goals it covers.
// Process competencies and guiding ideas come from the covered goals unless the assessment states them.
const landscapes = [{
  canonicalPath: 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
  semanticPath: 'curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json',
  idNamespace: 'DE-GYM-CANONICAL-MATH',
  framework: 'canonical-gymnasium-math',
  // The four curricular goals of the planar vector ladder raise the reviewed total from 807 to 811,
  // the second-derivative extremum criterion to 812, the two complex-number goals to 814 and
  // the estimate of an unknown proportion from a sample (e712d450) to 815,
  // the ten goals of grades 5 to 10 from the standards for the Mittlerer Schulabschluss to 825.
  curricularAtomicCount: 825,
  units: [{
    id: 'math-dot-product-projection',
    revision: '2026-11-13-v2',
    label: 'Skalarprodukt über orthogonale Projektion deuten',
    labelEn: 'Interpreting the dot product through orthogonal projection',
    promise: 'Ich kann einen Vektor orthogonal auf die Richtung eines anderen Vektors projizieren und damit die Definition des Skalarprodukts geometrisch veranschaulichen und fachsprachlich erläutern. So wird aus einer Rechenvorschrift eine anschauliche Größe, auf die Projektionen als lineare Abbildungen aufbauen.',
    promiseEn: 'I can project a vector orthogonally onto the direction of another vector and use this to illustrate the definition of the dot product geometrically and explain it in mathematical language. This turns a calculation rule into a quantity with a geometric meaning, on which projections as linear maps build.',
    ownGoalIds: ['3016ec37-1c2e-47db-83f5-e767923bc97e'],
    reviewPath: `${reviews}/math-dot-product-projection-2026-11-13.md`,
    reviewDate: '2026-11-13',
    sourcePath: `${assessments}/mathematik/sekii/q2/dot-projection-signed-20261113-v1/tasks.md`,
    assessments: [{
      sectionKey: 'dot-projection-signed',
      shortKey: 'canonical_math_sek2_q2_unit_dot_projection_signed',
      stepIdPrefix: 'q2_unit_dot_projection_signed',
      title: 'Skalarprodukt über die orthogonale Projektion begründen',
      titleEn: 'Justify the dot product through orthogonal projection',
      description: 'Die lernende Person kann in einer Q2-Prüfungsaufgabe die orthogonale Projektion eines Vektors auf eine beliebige Richtung bestimmen, daraus die geometrische Bedeutung des Skalarprodukts einschließlich seines Vorzeichens herleiten und fachsprachlich begründen.',
      descriptionEn: 'The learner can, in a Q2 assessment, determine the orthogonal projection of a vector onto an arbitrary direction, derive from it the geometric meaning of the dot product including its sign, and justify it in mathematical language.',
      tags: ['GK', 'LK', 'Practice', 'Assessment', 'ExamTask', 'canonical', 'phase:Q2'],
      phase: 'Q2',
      area: 'LinearAlgebra',
      topicCode: 'CANONICAL.MATH.SEK2.Q2.UNIT.DOT_PROJECTION_SIGNED',
      practiceClusterId: '14b19ee4-364e-50bd-b6a3-499471356ef3',
      requires: ['3016ec37-1c2e-47db-83f5-e767923bc97e'],
      coveredGoalIds: ['3016ec37-1c2e-47db-83f5-e767923bc97e'],
    }],
  }, {
    id: 'math-natural-numbers',
    revision: '2026-11-20-v2',
    label: 'Natürliche Zahlen verstehen und darstellen',
    labelEn: 'Understanding and representing natural numbers',
    promise: 'Ich kann natürliche Zahlen in Ziffern und Worten schreiben, am Zahlenstrahl verorten, vergleichen und sinnvoll runden. Ich kann erklären, wie das Stellenwertsystem aufgebaut ist, und begründen, warum es keine größte natürliche Zahl gibt. So kann ich große Zahlen aus Tabellen und Texten sicher einordnen; darauf bauen das Rechnen mit natürlichen Zahlen, die ganzen Zahlen und die Brüche auf.',
    promiseEn: 'I can write natural numbers in digits and in words, locate them on the number line, compare them and round them sensibly. I can explain how the place-value system is built and justify why there is no largest natural number. This lets me judge large numbers from tables and texts with confidence; calculating with natural numbers, the integers and fractions build on it.',
    ownGoalIds: ['cf474eab-1379-4877-907e-58b0892ce734', '9ef6c4fa-b97a-5d7a-86c1-96690f02d916', '624764d6-becd-5f9b-ada3-0d4f9d143073',
      'fe07241a-b779-5f35-a82d-7aa51ae74f42', '1a25ef44-f310-4c23-9ba8-44baec60d3b0'],
    reviewPath: `${reviews}/math-natural-numbers-2026-11-20-v2.md`,
    reviewDate: '2026-11-20',
    reviewFormat: 'source-bindings-v2',
    assessments: [{
      sectionKey: 'natural-numbers-order',
      sourcePath: `${assessments}/mathematik/seki/j5/natural-numbers-order-20261120-v2/tasks.md`,
      shortKey: 'canonical_math_sek1_j5_unit_natural_numbers_order',
      stepIdPrefix: 'j5_unit_natural_numbers_order',
      title: 'Natürliche Zahlen darstellen, am Zahlenstrahl verorten und ordnen',
      titleEn: 'Represent natural numbers, locate them on the number line and order them',
      description: 'Die lernende Person kann in einer Prüfungsaufgabe der Jahrgangsstufe 5 natürliche Zahlen in Ziffern und Worten darstellen, begründet vergleichen und ordnen sowie ihre Lage am Zahlenstrahl aus der Skalierung bestimmen und begründen.',
      descriptionEn: 'The learner can, in a grade 5 assessment, represent natural numbers in digits and in words, compare and order them with reasons, and determine and justify their position on the number line from its scale.',
      tags: ['GK', 'LK', 'Practice', 'Assessment', 'canonical', 'phase:SekI', 'ExamTask'],
      phase: 'J5',
      area: 'Arithmetic',
      topicCode: 'CANONICAL.MATH.SEK1.J5.UNIT.NATURAL_NUMBERS_ORDER',
      practiceClusterId: '81c8da58-9258-488e-9ab8-48500ab31652',
      requires: ['9ef6c4fa-b97a-5d7a-86c1-96690f02d916'],
      coveredGoalIds: ['cf474eab-1379-4877-907e-58b0892ce734', '9ef6c4fa-b97a-5d7a-86c1-96690f02d916'],
    }, {
      sectionKey: 'natural-numbers-place-value',
      sourcePath: `${assessments}/mathematik/seki/j5/natural-numbers-place-value-20261120-v2/tasks.md`,
      shortKey: 'canonical_math_sek1_j5_unit_natural_numbers_place_value',
      stepIdPrefix: 'j5_unit_natural_numbers_place_value',
      title: 'Stellenwertsystem erklären, runden und Unbegrenztheit begründen',
      titleEn: 'Explain the place-value system, round, and justify that the natural numbers are unbounded',
      description: 'Die lernende Person kann in einer Prüfungsaufgabe der Jahrgangsstufe 5 natürliche Zahlen in Stellenwerte zerlegen, das Dezimalsystem mit einem gegebenen anderen Stellenwertsystem vergleichen, Zahlen sachgerecht runden und die Näherung deuten sowie mit dem Nachfolgerprinzip begründen, dass es keine größte natürliche Zahl gibt.',
      descriptionEn: 'The learner can, in a grade 5 assessment, decompose natural numbers into place values, compare the decimal system with a given other place-value system, round numbers to suit the context and interpret the approximation, and justify with the successor principle that there is no largest natural number.',
      tags: ['GK', 'LK', 'Practice', 'Assessment', 'canonical', 'phase:SekI', 'ExamTask'],
      phase: 'J5',
      area: 'Arithmetic',
      topicCode: 'CANONICAL.MATH.SEK1.J5.UNIT.NATURAL_NUMBERS_PLACE_VALUE',
      practiceClusterId: '81c8da58-9258-488e-9ab8-48500ab31652',
      requires: ['fe07241a-b779-5f35-a82d-7aa51ae74f42', '1a25ef44-f310-4c23-9ba8-44baec60d3b0'],
      coveredGoalIds: ['624764d6-becd-5f9b-ada3-0d4f9d143073', 'fe07241a-b779-5f35-a82d-7aa51ae74f42', '1a25ef44-f310-4c23-9ba8-44baec60d3b0'],
    }],
  }],
}, {
  canonicalPath: 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json',
  semanticPath: 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json',
  idNamespace: 'DE-GYM-CANONICAL-PHYSICS',
  framework: 'canonical-gymnasium-physics',
  // Three reviewed semiconductor atoms and four K3/K6 ordinary goals are current, and the three
  // momentum goals of E.2 (individual and total momentum, mean and instantaneous resultant force).
  // W1 adds the force-balance and graphical weight-resolution goals; all prior atoms remain.
  // Case 8 adds the Leistungskurs goal of Mecklenburg-Vorpommern on why entanglement alone
  // transmits no message (dd725435); all prior atoms remain.
  // S1.06 adds prediction (ec183d9d) and the range of plausible speeds (fb45c7a0).
  // S1.07 adds mean acceleration from two velocity measurements (19872eeb).
  // Weg A adds a measured circuit and a charge balance (14fc5a25 and 6d9cfc4f).
  // The open blocks from E1 to Q3 add six goals of the national course: 185bba34, f76f047b, b1cd5ae5,
  // e5843313, e8a2f235 and 73d52175.
  // The blocks of grades 5 to 10 add air resistance at terminal speed (de332859).
  curricularAtomicCount: 510,
  // Physics cluster weights are authored workload weights, not counts of atomic descendants,
  // and Physics marks an assessment by its exam data alone; the projection adds the node kind.
  countedClusterWeights: false,
  examNodeKind: false,
  units: [{
    id: 'physics-constant-acceleration',
    // E.1 cut accepted by the Product Owner on 23 Nov 2026: this unit is child unit 2,
    // "Freier Fall schwerer Kugeln". The vertical-throw assessments credit the narrowed
    // modelling goal and close child unit 3, so they and that goal left the unit. The new
    // goals of child unit 2 join it once a reviewed own assessment covers them (R2).
    revision: '2026-11-23-v4',
    label: 'Freier Fall schwerer Kugeln',
    labelEn: 'Free fall of heavy balls',
    promise: 'Ich kann den freien Fall einer schweren Kugel messen und als gleichmäßig beschleunigte Bewegung beschreiben: Ich halte Fallhöhe und Fallzeit in einem Messprotokoll fest, stelle die Bewegung im t-v-Diagramm dar, bestimme die Beschleunigung und stelle Zeit-Ort- und Zeit-Geschwindigkeits-Gesetz auf. Ich gebe an, wie genau meine Messwerte sind. Darauf bauen der Fall leichter Körper, Würfe in zwei Dimensionen, Kräfte und Energie auf.',
    promiseEn: 'I can measure the free fall of a heavy ball and describe it as uniformly accelerated motion: I record drop height and fall time in a measurement log, represent the motion in a time-velocity graph, determine the acceleration and set up the time-position and time-velocity laws. I state how precise my measurements are. The fall of light bodies, projectile motion in two dimensions, forces and energy build on it.',
    ownGoalIds: ['e4b38061-1f28-43ad-8371-a3e7c0e81856'],
    ownOrientationGoalIds: ['b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e'],
    reviewPath: hesseE1CoverageReview,
    reviewDate: '2026-11-24',
    assessments: [{
      // This full, independently content-reviewed current assessment already
      // exists in the K3/K6 stream. Bind its exact task/rubric; never regenerate
      // its content from a second copy or transfer a historical learner result.
      existingGoalId: 'a8dc0290-9f80-5763-8943-e16b8d2aa860',
      coveredGoalIds: ['e4b38061-1f28-43ad-8371-a3e7c0e81856'],
      reviewPath: 'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-released-marking-headings-20261124-v1/r2-coverage.actual.json',
      taskRevision: 'sha256:24ce83af76cf0f35cf887456750e3195f1a8dc624d3eb1919c1bd7ca5cf62e1d',
      rubricRevision: 'sha256:bdc5a7d9be989f8f4c27d304253415322c68e4135dd306249a4d8a950d8236e1',
    }, {
      existingGoalId: 'f13ca187-b680-5f47-b4ad-76bd474bd8a2',
      coveredGoalIds: ['e4b38061-1f28-43ad-8371-a3e7c0e81856'],
      reviewPath: hesseE1CoverageReview,
      taskRevision: 'sha256:60fd37773d8c386435226a4afa6e2db9e1edf0e4fa910f7a740762bbbf59b1a2',
      rubricRevision: 'sha256:8ec3a6879f22c7820b05480a721b34e59bc476f72778997eb309f2f088c4cbb2',
    }],
  }],
  // Closing tasks of the learning units declared in the eight Hessian Physics views (composition
  // view 1.4; Product Owner decision 1 of 30 November 2026: a unit belongs to the Hessian course and
  // lives in its views, the goals stay shared). The catalog holds only the assessment goals, each in
  // its practice cluster and applicable in Hesse alone by an explicit override, like the parts A to D.
  // The unit a task closes is its place in the views (scripts/generate_hessen_physics_stage_views.py).
  // They enter the catalog as released assessments only after two independent markers and two coverage
  // reviewers have read them: until reviewStatus here says released, their sources are checked and held back.
  viewUnitAssessments: {
    reviewPath: `${hesseUnitRecord}/README.md`,
    reviewDate: '2026-12-01',
    reviewStatus: 'needs_review',
    applicability: ['DE-HE'],
    assessments: [
    // N1, N2 and N3 close E.1 children; they wait until the E.1 section assessment policy names them
    // (it requires exactly the parts A to D and two other tasks in a section selection).
    { // N4, closes physics-e2-inertia
      viewUnit: "physics-e2-inertia", sourcePath: `${hesseUnitSources}/a2-n4-traegheit.md`, sectionKey: "e2-inertia-closing",
      shortKey: "canonical_physics_e2_unit_inertia", stepIdPrefix: "e2_unit_inertia",
      title: "Abschlussaufgabe: Trägheit, Kraftgleichgewicht und Inertialsysteme",
      titleEn: "Closing task: inertia, zero net force and inertial frames",
      description: "Die lernende Person kann in einer Abschlussaufgabe Newtons erstes Axiom vollständig formulieren, Messwerte und Alltagssituationen damit deuten und begründet entscheiden, in welchen Bezugssystemen das Trägheitsgesetz gilt.",
      descriptionEn: "The learner can, in a closing task, state Newton's first law completely, use it to interpret measurements and everyday situations, and decide with reasons in which reference frames the law of inertia holds.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.INERTIA",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK2_MODELLIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["32b896b9-f2f1-4d4e-96ad-e869ac3d3759", "00245a43-eb89-47d2-92d7-21799dbec9f3"],
      coveredGoalIds: ["31a2ef52-114b-4d2c-a720-6ef5a390b6dc", "32b896b9-f2f1-4d4e-96ad-e869ac3d3759", "00245a43-eb89-47d2-92d7-21799dbec9f3"],
      expectedId: "13fffbeb-529c-5dd9-8c35-e6b777469f86",
    },
    { // N5, closes physics-e2-force-mass-acceleration
      viewUnit: "physics-e2-force-mass-acceleration", sourcePath: `${hesseUnitSources}/a2-n5-kraft-masse-beschleunigung.md`, sectionKey: "e2-force-mass-acceleration-closing",
      shortKey: "canonical_physics_e2_unit_force_mass_acceleration", stepIdPrefix: "e2_unit_force_mass_acceleration",
      title: "Abschlussaufgabe: Kraft, Masse und Beschleunigung",
      titleEn: "Closing task: force, mass and acceleration",
      description: "Die lernende Person kann in einer Abschlussaufgabe Newtons zweites Axiom für konstante Masse formulieren und an Messwerten prüfen, es mit einer gewählten positiven Richtung von der Resultierenden zur Beschleunigung und von der Beschleunigung zur Resultierenden anwenden und Kräftegleichgewicht von beschleunigter Bewegung unterscheiden.",
      descriptionEn: "The learner can, in a closing task, state Newton's second law for constant mass and check it against measurements, apply it with a chosen positive direction from the net force to the acceleration and from the acceleration to the net force, and tell balanced forces from accelerated motion.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.FORCE_MASS_ACCELERATION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["5f289cdc-fda1-4058-b44f-041ba1398e79"],
      coveredGoalIds: ["a94cfe1c-6f87-47ff-b4f3-31a58d4c6c20", "5f289cdc-fda1-4058-b44f-041ba1398e79"],
      expectedId: "bec98215-8718-5065-8abb-6401926e143a",
    },
    { // N6, closes physics-e2-force-and-counterforce
      viewUnit: "physics-e2-force-and-counterforce", sourcePath: `${hesseUnitSources}/a2-n6-kraft-gegenkraft.md`, sectionKey: "e2-force-and-counterforce-closing",
      shortKey: "canonical_physics_e2_unit_force_and_counterforce", stepIdPrefix: "e2_unit_force_and_counterforce",
      title: "Abschlussaufgabe: Kraft und Gegenkraft",
      titleEn: "Closing task: force and counterforce",
      description: "Die lernende Person kann in einer Abschlussaufgabe Newtons drittes Axiom formulieren, Wechselwirkungspaare zwischen zwei Körpern in Alltagssituationen erkennen und mit ihren Folgen für beide Körper beschreiben und sie von einem Kräftegleichgewicht an einem einzigen Körper unterscheiden.",
      descriptionEn: "The learner can, in a closing task, state Newton's third law, recognise interaction pairs between two bodies in everyday situations and describe their consequences for both bodies, and tell them from balanced forces on a single body.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.FORCE_AND_COUNTERFORCE",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK2_MODELLIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["a0aaedcb-41f8-4891-af77-a69a76b8c10d"],
      coveredGoalIds: ["ad984bb6-e225-432a-952d-d83cda40b7f8", "a0aaedcb-41f8-4891-af77-a69a76b8c10d"],
      expectedId: "cc941074-42f5-5c0a-8416-adc2ea6ad5c8",
    },
    { // N7, closes physics-e2-several-forces
      viewUnit: "physics-e2-several-forces", sourcePath: `${hesseUnitSources}/a2-n7-reibung.md`, sectionKey: "e2-friction-closing",
      shortKey: "canonical_physics_e2_unit_friction", stepIdPrefix: "e2_unit_friction",
      title: "Abschlussaufgabe: Reibung als Kraft",
      titleEn: "Closing task: friction as a force",
      description: "Die lernende Person kann in einer Abschlussaufgabe Haft- und Gleitreibung an der Relativbewegung der Kontaktflächen unterscheiden, die Richtung der Reibungskraft begründen, Reibung als eine Kraft in der Grundgleichung mit gewählter positiver Richtung verwenden und ihre Wirkung auf die Bewegung beurteilen.",
      descriptionEn: "The learner can, in a closing task, tell static from sliding friction by the relative motion of the contact surfaces, justify the direction of the frictional force, use friction as one force in the fundamental equation with a chosen positive direction, and judge its effect on the motion.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.FRICTION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK2_MODELLIEREN", "PK3_MATHEMATISIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["5fd45dbc-0eb1-591b-99a9-7386336f1456", "6ba20688-8cbf-5db1-bda8-346893798d2f"],
      coveredGoalIds: ["5fd45dbc-0eb1-591b-99a9-7386336f1456"],
      expectedId: "90c1eaca-f54d-5d18-8639-d7c6a0d0abf6",
    },
    { // N8, closes physics-e2-several-forces
      viewUnit: "physics-e2-several-forces", sourcePath: `${hesseUnitSources}/a6-n8-sicherheitsabstaende.md`, sectionKey: "e2-safety-distance-closing",
      shortKey: "canonical_physics_e2_unit_safety_distance", stepIdPrefix: "e2_unit_safety_distance",
      title: "Abschlussaufgabe: Anhalteweg und Sicherheitsabstand",
      titleEn: "Closing task: stopping distance and safe distance",
      description: "Die lernende Person kann in einer Abschlussaufgabe Reaktions-, Brems- und Anhalteweg aus dem $t$-$v$-Diagramm eines einfachen Anhaltemodells bestimmen, die Abhängigkeit von Geschwindigkeit, Reaktionszeit und Bremsverzögerung begründen und damit Faustregeln für den Sicherheitsabstand sowie Alltagssituationen im Straßenverkehr bewerten.",
      descriptionEn: "The learner can, in a closing task, determine reaction, braking and stopping distances from the $t$-$v$ diagram of a simple stopping model, justify their dependence on speed, reaction time and deceleration, and use this to assess rules of thumb for the safe following distance and everyday traffic situations.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.SAFETY_DISTANCE",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG", "LI_TECHNIK"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK5_BEWERTEN"],
      requires: ["4a2bf015-052b-4af0-aed7-324259fa1a8a"],
      coveredGoalIds: ["4a2bf015-052b-4af0-aed7-324259fa1a8a"],
      expectedId: "e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3",
    },
    { // N9, closes physics-e2-energy
      viewUnit: "physics-e2-energy", sourcePath: `${hesseUnitSources}/a3-n9-arbeit-und-energieformen.md`, sectionKey: "e2-work-energy-closing",
      shortKey: "canonical_physics_e2_unit_work_and_energy_forms", stepIdPrefix: "e2_unit_work_energy",
      title: "Abschlussaufgabe: Arbeit, kinetische und potenzielle Energie",
      titleEn: "Closing task: work, kinetic and potential energy",
      description: "Die lernende Person kann in einer Abschlussaufgabe mechanische Arbeit mit ihrem Vorzeichen als Energieübertragung über eine Systemgrenze deuten und berechnen, die kinetische Energie berechnen und ihre quadratische Abhängigkeit von der Geschwindigkeit begründen sowie die potenzielle Energie des Systems Erde–Körper zu gewählten Bezugshöhen bestimmen und mit der Arbeit beim Heben bilanzieren.",
      descriptionEn: "The learner can, in a closing task, interpret and calculate mechanical work with its sign as energy transfer across a system boundary, calculate kinetic energy and justify its square dependence on speed, and determine the potential energy of the Earth–body system for chosen reference heights and balance it against the work done in lifting.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.WORK_AND_ENERGY_FORMS",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_ENERGIE"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["c1c71daa-042b-4f4c-8c31-0ac366f5149e", "7eeff2de-6015-49a6-a96e-a488d886dc9f", "6affc2ea-ecd2-4fcd-8877-3ffa15b0425b"],
      coveredGoalIds: ["c1c71daa-042b-4f4c-8c31-0ac366f5149e", "7eeff2de-6015-49a6-a96e-a488d886dc9f", "6affc2ea-ecd2-4fcd-8877-3ffa15b0425b"],
      expectedId: "9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05",
    },
    { // K3r2, closes physics-e2-energy
      viewUnit: "physics-e2-energy", sourcePath: `${hesseUnitSources}/a3-k3-kinetische-energie-herleiten.md`, sectionKey: "e2-kinetic-energy-derivation-closing",
      shortKey: "canonical_physics_e2_unit_kinetic_energy_derivation", stepIdPrefix: "e2_unit_kinetic_energy_derivation",
      title: "Abschlussaufgabe: Die Formel der kinetischen Energie herleiten",
      titleEn: "Closing task: derive the kinetic energy formula",
      description: "Die lernende Person kann in einer Abschlussaufgabe die Arbeit der resultierenden Kraft als kinetische Energie deuten, mit Newtons zweitem Axiom und den Bewegungsgesetzen die Formel $E_\\mathrm{kin} = \\frac{1}{2} m v^2$ herleiten, den Faktor $\\frac{1}{2}$ am Zeit-Geschwindigkeits-Diagramm begründen und die quadratische Abhängigkeit vom Geschwindigkeitsbetrag aus der Herleitung erklären.",
      descriptionEn: "The learner can, in a closing task, interpret the work of the net force as kinetic energy, derive the formula $E_\\mathrm{kin} = \\frac{1}{2} m v^2$ with Newton's second law and the equations of motion, justify the factor $\\frac{1}{2}$ with the time-velocity graph and explain the square dependence on the speed from the derivation.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.KINETIC_ENERGY_DERIVATION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_ENERGIE"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b"],
      coveredGoalIds: ["2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b"],
      expectedId: "367dd1be-5f2d-5d95-878c-7e0c8da57da3",
    },
    { // N10, closes physics-e2-energy
      viewUnit: "physics-e2-energy", sourcePath: `${hesseUnitSources}/a3-n10-energieerhaltung.md`, sectionKey: "e2-energy-conservation-closing",
      shortKey: "canonical_physics_e2_unit_energy_conservation", stepIdPrefix: "e2_unit_energy_conservation",
      title: "Abschlussaufgabe: Mechanische Energie, Energieerhaltung und Reibungsenergie",
      titleEn: "Closing task: mechanical energy, conservation of energy and frictional energy",
      description: "Die lernende Person kann in einer Abschlussaufgabe die mechanische Energie als Summe aus kinetischer und potenzieller Energie an Messwerten bestimmen und deuten, mit dem Energieerhaltungssatz und seiner Bedingung Geschwindigkeiten und Höhen vorhersagen und die Reibungsenergie als umgewandelten Teil der mechanischen Energie für ein gewähltes System bilanzieren.",
      descriptionEn: "The learner can, in a closing task, determine and interpret mechanical energy as the sum of kinetic and potential energy from measurements, predict speeds and heights with the law of conservation of energy and its condition, and account for frictional energy as the converted part of the mechanical energy for a chosen system.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.ENERGY_CONSERVATION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_ENERGIE"], processCompetencies: ["PK2_MODELLIEREN", "PK3_MATHEMATISIEREN"],
      requires: ["253a71d2-e751-4c63-acbe-238b71463cd8", "7eeff2de-6015-49a6-a96e-a488d886dc9f", "6affc2ea-ecd2-4fcd-8877-3ffa15b0425b"],
      coveredGoalIds: ["94784e0a-7ddc-48be-91fb-dc82b78eb322", "91c49019-ea51-4ce5-a919-c91c45b25e83", "253a71d2-e751-4c63-acbe-238b71463cd8"],
      expectedId: "5aec5059-3d82-581b-82fe-e27ef10c5e9a",
    },
    { // N11, closes physics-e2-momentum
      viewUnit: "physics-e2-momentum", sourcePath: `${hesseUnitSources}/a3-n11-impuls-und-kraftstoss.md`, sectionKey: "e2-momentum-impulse-closing",
      shortKey: "canonical_physics_e2_unit_momentum_and_impulse", stepIdPrefix: "e2_unit_momentum_impulse",
      title: "Abschlussaufgabe: Impuls, Impulserhaltung und Kraftstoß",
      titleEn: "Closing task: momentum, conservation of momentum and impulse",
      description: "Die lernende Person kann in einer Abschlussaufgabe Einzelimpulse und Gesamtimpuls auf einer Geraden mit Vorzeichen bestimmen, die Impulserhaltung mit ihrer Bedingung auf einen Rückstoß anwenden und ihre Grenzen erkennen, den Kraftstoß aus einem Kraft-Zeit-Verlauf bestimmen und mit der Impulsänderung verknüpfen und damit die Wirkung von Knautschzone, Gurt und Airbag erklären.",
      descriptionEn: "The learner can, in a closing task, determine individual and total momenta along a line with signs, apply conservation of momentum with its condition to a recoil and recognise its limits, determine the impulse from a force–time record and relate it to the change of momentum, and use this to explain the effect of crumple zone, seat belt and airbag.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.MOMENTUM_AND_IMPULSE",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG", "LI_TECHNIK"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK5_BEWERTEN"],
      requires: ["1232febe-868a-4dac-b4c2-e35789434601"],
      coveredGoalIds: ["53afbda1-5776-502b-8867-471975d7b766", "839ecc8f-3a60-418b-bc92-64bfeef33824", "e790de73-f8e5-4027-bc05-9f12a0e8c9cb", "1232febe-868a-4dac-b4c2-e35789434601"],
      expectedId: "212ef2a4-33ab-5572-8ddd-15a864ff957d",
    },
    { // N12, closes physics-e2-momentum
      viewUnit: "physics-e2-momentum", sourcePath: `${hesseUnitSources}/a3-n12-stoesse.md`, sectionKey: "e2-collisions-closing",
      shortKey: "canonical_physics_e2_unit_collisions", stepIdPrefix: "e2_unit_collisions",
      title: "Abschlussaufgabe: Elastische und unelastische Stöße",
      titleEn: "Closing task: elastic and inelastic collisions",
      description: "Die lernende Person kann in einer Abschlussaufgabe eindimensionale Stöße mit einem ruhenden Partner an gelieferten Messwerten mit Impuls- und Energieerhaltung untersuchen, elastische von unelastischen Stößen fachlich abgrenzen, die Energieumwandlung beim unelastischen Stoß beschreiben und die Rolle der Erhaltungssätze für Vorhersagen ohne Kenntnis der Kräfte erklären.",
      descriptionEn: "The learner can, in a closing task, investigate one-dimensional collisions with a partner at rest from supplied measurements using conservation of momentum and energy, distinguish elastic from inelastic collisions, describe the energy conversion in an inelastic collision, and explain the role of conservation laws for predictions without knowing the forces.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.COLLISIONS",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG", "LI_ENERGIE"], processCompetencies: ["PK2_MODELLIEREN", "PK3_MATHEMATISIEREN"],
      requires: ["d168ae5d-f36f-4ad4-b070-d5931f8d70d1", "0da13365-02c2-44f1-8a81-d524ca0ac3ae", "2eecd0e2-a7ca-4568-9b12-3d47706c65fb"],
      coveredGoalIds: ["d168ae5d-f36f-4ad4-b070-d5931f8d70d1", "0da13365-02c2-44f1-8a81-d524ca0ac3ae", "2eecd0e2-a7ca-4568-9b12-3d47706c65fb"],
      expectedId: "206ef70e-1e96-5320-8340-bebcd5f59bbf",
    },
    { // N14, closes physics-e2-momentum
      viewUnit: "physics-e2-momentum", sourcePath: `${hesseUnitSources}/a3-n14-impulserhaltung-herleiten.md`, sectionKey: "e2-momentum-derivation-closing",
      shortKey: "canonical_physics_e2_unit_momentum_derivation", stepIdPrefix: "e2_unit_momentum_derivation",
      title: "Abschlussaufgabe: Impulserhaltung aus den Newton'schen Axiomen herleiten (LK)",
      titleEn: "Closing task: derive conservation of momentum from Newton's laws (advanced course)",
      description: "Die lernende Person kann in einer Abschlussaufgabe für ein materiell abgeschlossenes System zweier Körper aus Newtons zweitem und drittem Axiom herleiten, dass die Änderungsrate des Gesamtimpulses gleich der resultierenden äußeren Kraft ist, daraus mit dem Hauptsatz den Gesamtimpuls an den Grenzen eines Intervalls bestimmen und die Bedingungen für gleiche Randwerte und für fortlaufende Erhaltung an Beispielen unterscheiden.",
      descriptionEn: "The learner can, in a closing task, derive for a materially closed system of two bodies from Newton's second and third laws that the rate of change of total momentum equals the net external force, use the fundamental theorem to determine the total momentum at the boundaries of an interval, and distinguish the conditions for equal boundary values and for continuous conservation in examples.",
      tags: ["LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E2.UNIT.MOMENTUM_DERIVATION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK3_MATHEMATISIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["f524f05c-4456-4fc3-a1f7-f40741fc1f16"],
      coveredGoalIds: ["f524f05c-4456-4fc3-a1f7-f40741fc1f16"],
      expectedId: "82b6a779-8126-5090-8ca2-ec1efebe09f9",
    },
    { // N15, closes he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49
      viewUnit: "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", sourcePath: `${hesseUnitSources}/a4-n15-kreisbewegung-kurvenfahrt.md`, sectionKey: "e3-circular-motion-closing",
      shortKey: "canonical_physics_e3_unit_circular_motion", stepIdPrefix: "e3_unit_circular_motion",
      title: "Abschlussaufgabe: Kreisbewegung und Kurvenfahrt",
      titleEn: "Closing task: circular motion and driving through a bend",
      description: "Die lernende Person kann in einer Abschlussaufgabe Bahn- und Winkelgeschwindigkeit bestimmen und vergleichen, die Zentripetalkraft als Resultierende herleiten, gleichförmige Kreisbewegungen mit ihr quantitativ analysieren und eine Kurvenfahrt mit Haftreibung beurteilen.",
      descriptionEn: "The learner can, in a closing task, find and compare tangential and angular speed, derive the centripetal force as a net force, analyse uniform circular motions quantitatively with it, and assess driving through a bend with static friction.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E3.UNIT.CIRCULAR_MOTION",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK2_MODELLIEREN", "PK3_MATHEMATISIEREN"],
      requires: ["e2da5eec-45de-5527-9ad7-16f41cacbe58"],
      coveredGoalIds: ["ec7a0a68-730b-5c94-ac72-a937508f8303", "e918b31f-6f39-5dee-ade6-3617080fb24f", "accb1d9e-cd48-5983-bcef-9b9bca4a9114", "e2da5eec-45de-5527-9ad7-16f41cacbe58"],
      expectedId: "3bd5cf5e-bf2d-5229-8e48-34dbf843449a",
    },
    { // N16, closes he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49
      viewUnit: "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", sourcePath: `${hesseUnitSources}/a4-n16-bezugssysteme-wurf-scheinkraefte.md`, sectionKey: "e3-frames-and-fictitious-forces-closing",
      shortKey: "canonical_physics_e3_unit_frames_and_fictitious_forces", stepIdPrefix: "e3_unit_frames_and_fictitious_forces",
      title: "Abschlussaufgabe: Bezugssysteme, Wurfgeschwindigkeit und Scheinkräfte",
      titleEn: "Closing task: frames of reference, the velocity of a throw and fictitious forces",
      description: "Die lernende Person kann in einer Abschlussaufgabe Geschwindigkeiten über ein benanntes Zwischenbezugssystem verketten und in einer eigenen Konstruktion zusammensetzen, die Geschwindigkeit beim waagerechten Wurf nach Betrag und Richtung bestimmen und Scheinkräfte in beschleunigten Bezugssystemen erklären.",
      descriptionEn: "The learner can, in a closing task, chain velocities through a named intermediate frame and combine them in a separate construction, find the velocity in a horizontal throw in magnitude and direction, and explain fictitious forces in accelerated frames.",
      tags: ["GK", "LK", "Practice", "Assessment", "canonical"], phase: 'E', area: 'Mechanik', topicCode: "CANONICAL.PHYSICS.E3.UNIT.FRAMES_AND_FICTITIOUS_FORCES",
      practiceClusterId: "424b07df-bf66-5d7f-99f5-f28b32ad1f22",
      guidingIdeas: ["LI_BEWEGUNG"], processCompetencies: ["PK2_MODELLIEREN", "PK4_KOMMUNIZIEREN"],
      requires: ["0fee53f2-1c02-5b12-9b6c-aa9fa462d921", "39b2a0c4-eecf-5049-b58f-e790790a3bf2", "b77a7e93-22f9-5722-a4cc-f18a149ab030"],
      coveredGoalIds: ["68c90ba6-c438-463c-9a53-cf61062d416a", "0fee53f2-1c02-5b12-9b6c-aa9fa462d921", "39b2a0c4-eecf-5049-b58f-e790790a3bf2"],
      expectedId: "ff194dd3-4c7d-509f-89ff-279aaa34957f",
    },
    ],
  },
}]

const write = process.argv.includes('--write')
assert(process.argv.slice(2).every((arg) => arg === '--write'), 'Only --write is supported')
const readText = (path) => readFileSync(resolve(root, path), 'utf8')
const serialize = (value) => JSON.stringify(value, null, 2) + '\n'
const sortedUnion = (lists) => [...new Set(lists.flat())].sort()
// The English edition of a section (`## <key>-en`: task, solution, scoring), where the source has one.
// Its rubric must have the German steps and points; each step gains `descriptionEn`.
const readEnglishSection = (source, sourcePath, sectionKey, scoring) => {
  const block = source.split(`## ${sectionKey}-en\n`)[1]?.split('\n## ')[0]
  if (!block) return null
  const taskContentEn = block.split('### English task\n')[1]?.split('\n### English solution')[0]?.trim()
  const solution = block.split('### English solution\n')[1]?.split('\n### English scoring\n')[0]?.trim()
  const rubric = block.split('\n### English scoring\n')[1]
  assert(taskContentEn && solution && rubric, `${sourcePath}: incomplete English section ${sectionKey}-en`)
  const lines = rubric.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('|'))
  const [heading, , ...rows] = lines
  assert.equal(heading, '| Step | Marks | Criterion |', `${sectionKey}-en: unexpected rubric columns`)
  const notes = rubric.slice(0, rubric.indexOf(heading)).trim()
  const steps = rows.map((row, index) => {
    const cells = /^\| (\d+) \| ([1-9]\d*) \| (.+) \|$/u.exec(row)
    assert(cells && cells[1] === String(index + 1), `${sectionKey}-en: invalid rubric row ${index + 1}`)
    assert.equal(Number(cells[2]), scoring.steps[index]?.points, `${sectionKey}-en: step ${index + 1} differs from the German points`)
    return cells[3].trim()
  })
  assert.equal(steps.length, scoring.steps.length, `${sectionKey}-en: other steps than the German rubric`)
  const totals = rubric.match(/There are (\d+) marks available\. A total of (\d+) marks is a pass\./u)
  assert(totals && Number(totals[1]) === scoring.maxPoints && Number(totals[2]) === scoring.passingPoints,
    `${sectionKey}-en: totals differ from the German rubric`)
  return { taskContentEn, solutionContentEn: notes ? `${solution}\n\n**Scoring notes**\n\n${notes}` : solution, stepDescriptionsEn: steps }
}

const report = []
for (const landscape of landscapes) {
  const canonical = JSON.parse(readText(landscape.canonicalPath))
  const semantic = JSON.parse(readText(landscape.semanticPath))
  const before = { canonical: serialize(canonical), semantic: serialize(semantic) }
  const byId = new Map(canonical.goals.map((goal) => [goal.id, goal]))
  const decisionById = new Map(semantic.decisions.map((decision) => [decision.goalId, decision]))
  assert(byId.size === canonical.goals.length && decisionById.size === semantic.decisions.length, 'Duplicate goal or decision ID')
  const parents = new Map()
  for (const goal of canonical.goals) for (const child of goal.contains ?? []) parents.set(child, [...(parents.get(child) ?? []), goal.id])
  const ancestorsOf = (id, found = new Set()) => {
    for (const parent of parents.get(id) ?? []) if (!found.has(parent)) { found.add(parent); ancestorsOf(parent, found) }
    return found
  }
  const ordinary = (id) => {
    const goal = byId.get(id)
    assert(goal?.type === 'atomic' && !goal.examData, `Unexpected ordinary goal ${id}`)
    return goal
  }
  const touchedAncestors = new Set()

  for (const unit of landscape.units) {
    if (unit.reviewFormat !== undefined) assert.equal(unit.reviewFormat, 'source-bindings-v2', `${unit.id}: unknown review format`)
    assert(existsSync(resolve(root, unit.reviewPath)), `Missing review record ${unit.reviewPath}`)
    unit.ownGoalIds.forEach(ordinary)
    const coverageReviews = []
    const assessmentIds = []
    for (const declared of unit.assessments) {
      if (declared.existingGoalId) {
        const assessment = byId.get(declared.existingGoalId)
        assert(assessment?.examData && assessment.type === 'atomic', `${unit.id}: missing existing assessment ${declared.existingGoalId}`)
        assert(assessment.examData.reviewStatus === 'released', `${unit.id}: existing assessment is not released`)
        assert.deepEqual(assessmentReviewRevisions(assessment), {
          taskRevision: declared.taskRevision, rubricRevision: declared.rubricRevision,
        }, `${unit.id}: existing assessment differs from its exact reviewed task/rubric`)
        assert(declared.coveredGoalIds.every((id) => unit.ownGoalIds.includes(id)
          && assessment.examData.coveredGoalIds.includes(id)), `${unit.id}: invalid existing assessment coverage`)
        declared.coveredGoalIds.forEach(ordinary)
        const reference = declared.reviewPath ?? unit.reviewPath
        assert(existsSync(resolve(root, reference)), `Missing review record ${reference}`)
        coverageReviews.push({ assessmentGoalId: assessment.id, goalIds: declared.coveredGoalIds,
          reference, ...assessmentReviewRevisions(assessment) })
        assessmentIds.push(assessment.id)
        report.push({ unitId: unit.id, unitRevision: unit.revision, assessmentId: assessment.id,
          retainedExistingAssessment: true, maxPoints: assessment.examData.scoring.maxPoints,
          passingPoints: assessment.examData.scoring.passingPoints, ...coverageReviews.at(-1) })
        continue
      }
      const hex = createHash('sha1').update(`${landscape.idNamespace}:${declared.shortKey}`).digest('hex')
      const assessmentId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`
      const sourcePath = declared.sourcePath ?? unit.sourcePath
      const source = readText(sourcePath)
      const { taskContent, solutionContent, scoring, sectionHash } = readLearningUnitAssessmentSource(source, sourcePath, declared)
      const required = declared.requires.map(ordinary), covered = declared.coveredGoalIds.map(ordinary)
      assert(declared.coveredGoalIds.every((id) => unit.ownGoalIds.includes(id)), `${declared.sectionKey}: covers a goal the unit does not own`)
      const cluster = byId.get(declared.practiceClusterId)
      assert(cluster?.type === 'cluster', `${declared.sectionKey}: unexpected practice cluster`)
      const strands = declared.guidingIdeas ?? sortedUnion(covered.map((goal) => goal.dimensionTags.guidingIdeas))
      const assessment = {
        id: assessmentId,
        shortKey: declared.shortKey,
        title: declared.title,
        titleEn: declared.titleEn,
        description: declared.description,
        descriptionEn: declared.descriptionEn,
        core: true,
        weight: 1,
        tags: declared.tags,
        applicability: { jurisdiction: sortedUnion(required.map((goal) => goal.applicability.jurisdiction)) },
        extendedData: { applicabilityFromRequires: true, applicabilityMappingInheritance: 'boundary' },
        sourceRef: sourcePath,
        dimensionTags: {
          framework: landscape.framework, demandLevel: 'AB3',
          processCompetencies: declared.processCompetencies ?? sortedUnion(covered.map((goal) => goal.dimensionTags.processCompetencies)),
          guidingIdeas: strands,
          phase: declared.phase, area: declared.area, topicCode: declared.topicCode,
        },
        requires: declared.requires,
        contains: [],
        examples: [],
        resourceLinks: [],
        examData: {
          reviewStatus: 'released',
          reviewNote: machineReview(unit.reviewDate, sectionHash, unit.reviewPath, scoring),
          coveredGoalIds: declared.coveredGoalIds,
          coveredStrands: strands,
          demandLevels: ['AB1', 'AB2', 'AB3'],
          sourceArtifactPath: sourcePath,
          taskContent,
          solutionContent,
          scoring,
        },
        phase: declared.phase,
        type: 'atomic',
        ...(landscape.examNodeKind === false ? {} : { nodeKind: 'exam' }),
      }
      const revisions = assessmentReviewRevisions(assessment)
      if (unit.reviewFormat === 'source-bindings-v2') assertLearningUnitAssessmentReview(readText(unit.reviewPath), assessmentId, source, revisions)

      // Catalog: the assessment goal, its cluster membership and the weights of its ancestors.
      const ancestors = [declared.practiceClusterId, ...ancestorsOf(declared.practiceClusterId)]
      const existing = byId.get(assessmentId)
      if (existing) canonical.goals[canonical.goals.indexOf(existing)] = assessment
      else {
        canonical.goals.push(assessment)
        cluster.contains.push(assessmentId)
        if (landscape.countedClusterWeights !== false) for (const id of ancestors) byId.get(id).weight += 1
      }
      byId.set(assessmentId, assessment)
      assert(cluster.contains.includes(assessmentId), `${declared.sectionKey}: not a member of its practice cluster`)
      // A practice cluster applies wherever one of its assessments does; the compiler derives the same union.
      const clusterJurisdictions = cluster.applicability?.jurisdiction
      if (clusterJurisdictions && assessment.applicability.jurisdiction.some((value) => !clusterJurisdictions.includes(value)))
        cluster.applicability.jurisdiction = sortedUnion([clusterJurisdictions, assessment.applicability.jurisdiction])
      ancestors.forEach((id) => touchedAncestors.add(id))

      // Semantic-kind ledger: one decision for the assessment.
      const decision = { goalId: assessmentId, sourceFingerprint: fingerprintSemanticKindSourceGoal(assessment),
        semanticKind: 'practiceAssessment', decisionStatus: 'authoritative', decisionBasis: 'reviewed-current-pilot-practice-assessment' }
      if (decisionById.has(assessmentId)) Object.assign(decisionById.get(assessmentId), decision)
      else {
        semantic.decisions.push(decision)
        decisionById.set(assessmentId, decision)
        semantic.counts.practiceAssessment += 1
        semantic.counts.total += 1
      }
      coverageReviews.push({ assessmentGoalId: assessmentId, goalIds: declared.coveredGoalIds, reference: unit.reviewPath,
        ...revisions })
      assessmentIds.push(assessmentId)
      report.push({ unitId: unit.id, unitRevision: unit.revision, assessmentId, sourceSectionSha256: sectionHash,
        maxPoints: scoring.maxPoints, passingPoints: scoring.passingPoints, steps: scoring.steps.length, ...coverageReviews.at(-1) })
    }
    const uncovered = unit.ownGoalIds.filter((id) => !coverageReviews.some((review) => review.goalIds.includes(id)))
    assert.deepEqual(uncovered, [], `Unit ${unit.id}: own goals without a reviewed assessment`)

    // Learning unit: it owns its goals and assessments, and carries the reviewed coverage.
    const declaration = { id: unit.id, kind: 'learningUnit', label: unit.label, labelEn: unit.labelEn, promise: unit.promise,
      promiseEn: unit.promiseEn, revision: unit.revision, coverageReviews }
    const at = canonical.programUnits.findIndex((entry) => entry.id === unit.id)
    if (at >= 0) canonical.programUnits[at] = declaration
    else canonical.programUnits.push(declaration)
    const own = [...unit.ownGoalIds, ...assessmentIds, ...(unit.ownOrientationGoalIds ?? [])]
      .map((goalId) => ({ goalId, unitId: unit.id, relation: 'own' }))
    const first = canonical.goalPlacements.findIndex((entry) => entry.unitId === unit.id)
    canonical.goalPlacements = canonical.goalPlacements.filter((entry) => entry.unitId !== unit.id)
    canonical.goalPlacements.splice(first >= 0 ? first : canonical.goalPlacements.length, 0, ...own)
  }

  // Closing tasks of units declared in views: the assessment goal, its cluster and its ledger decision.
  const viewUnits = landscape.viewUnitAssessments
  for (const declared of viewUnits?.assessments ?? []) {
    const hex = createHash('sha1').update(`${landscape.idNamespace}:${declared.shortKey}`).digest('hex')
    const assessmentId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`
    assert.equal(assessmentId, declared.expectedId, `${declared.sectionKey}: derived ID differs from the declared one`)
    const source = readText(declared.sourcePath)
    const { taskContent, solutionContent, scoring, sectionHash } = readLearningUnitAssessmentSource(source, declared.sourcePath, declared)
    const english = readEnglishSection(source, declared.sourcePath, declared.sectionKey, scoring)
    if (english) scoring.steps = scoring.steps.map((step, index) => ({ ...step, descriptionEn: english.stepDescriptionsEn[index] }))
    if (viewUnits.reviewStatus !== 'released') {
      assert(!byId.has(assessmentId), `${declared.sectionKey}: a held closing task is in the catalog`)
      report.push({ viewUnit: declared.viewUnit, assessmentId, sourceSectionSha256: sectionHash, held: viewUnits.reviewStatus })
      continue
    }
    declared.requires.forEach(ordinary)
    declared.coveredGoalIds.forEach(ordinary)
    const cluster = byId.get(declared.practiceClusterId)
    assert(cluster?.type === 'cluster', `${declared.sectionKey}: unexpected practice cluster`)
    const existing = byId.get(assessmentId)
    assert(!existing || existing.examData, `${declared.sectionKey}: ID collides with an ordinary goal`)
    const assessment = {
      id: assessmentId,
      shortKey: declared.shortKey,
      title: declared.title,
      titleEn: declared.titleEn,
      description: declared.description,
      descriptionEn: declared.descriptionEn,
      core: true,
      weight: 1,
      tags: declared.tags,
      applicability: { jurisdiction: viewUnits.applicability },
      extendedData: { applicabilityMappingInheritance: 'boundary', applicabilityOverrides: { jurisdiction: viewUnits.applicability } },
      sourceRef: declared.sourcePath,
      dimensionTags: {
        framework: landscape.framework, demandLevel: 'AB3',
        processCompetencies: declared.processCompetencies, guidingIdeas: declared.guidingIdeas,
        phase: declared.phase, area: declared.area, topicCode: declared.topicCode,
      },
      requires: declared.requires,
      contains: [],
      examples: [],
      resourceLinks: [],
      examData: {
        reviewStatus: viewUnits.reviewStatus,
        reviewNote: `Closing task of the learning unit ${declared.viewUnit} declared in the Hessian views; source section SHA-256 ${sectionHash}. `
          + (viewUnits.reviewStatus === 'released' ? '' : 'Released after two independent markers and two coverage reviewers. ')
          + `Review record: ${viewUnits.reviewPath}. No human review, learner trial or publication claimed.`,
        coveredGoalIds: declared.coveredGoalIds,
        coveredStrands: declared.guidingIdeas,
        demandLevels: ['AB1', 'AB2', 'AB3'],
        sourceArtifactPath: declared.sourcePath,
        taskContent,
        ...(english ? { taskContentEn: english.taskContentEn } : {}),
        solutionContent,
        ...(english ? { solutionContentEn: english.solutionContentEn } : {}),
        scoring,
      },
      phase: declared.phase,
      type: 'atomic',
      ...(landscape.examNodeKind === false ? {} : { nodeKind: 'exam' }),
    }
    if (existing) canonical.goals[canonical.goals.indexOf(existing)] = assessment
    else {
      canonical.goals.push(assessment)
      cluster.contains.push(assessmentId)
      if (landscape.countedClusterWeights !== false) for (const id of ancestorsOf(declared.practiceClusterId)) byId.get(id).weight += 1
    }
    byId.set(assessmentId, assessment)
    assert(cluster.contains.includes(assessmentId), `${declared.sectionKey}: not a member of its practice cluster`)
    for (const id of [declared.practiceClusterId, ...ancestorsOf(declared.practiceClusterId)]) touchedAncestors.add(id)
    const decision = { goalId: assessmentId, sourceFingerprint: fingerprintSemanticKindSourceGoal(assessment),
      semanticKind: 'practiceAssessment', decisionStatus: 'authoritative', decisionBasis: 'reviewed-current-pilot-practice-assessment' }
    if (decisionById.has(assessmentId)) Object.assign(decisionById.get(assessmentId), decision)
    else {
      semantic.decisions.push(decision)
      decisionById.set(assessmentId, decision)
      semantic.counts.practiceAssessment += 1
      semantic.counts.total += 1
    }
    report.push({ viewUnit: declared.viewUnit, assessmentId, sourceSectionSha256: sectionHash, maxPoints: scoring.maxPoints,
      passingPoints: scoring.passingPoints, steps: scoring.steps.length, english: Boolean(english),
      reviewStatus: viewUnits.reviewStatus, ...assessmentReviewRevisions(assessment) })
  }

  // Preserve the existing ledger order, also used by the subject generators.
  // Only new or changed assessment decisions and their ancestors are authored here.
  // Ancestors of a placed assessment get their current fingerprint.
  for (const id of touchedAncestors) {
    const ancestor = decisionById.get(id)
    assert(ancestor, `Missing semantic decision for ancestor ${id}`)
    ancestor.sourceFingerprint = fingerprintSemanticKindSourceGoal(byId.get(id))
  }
  assert(semantic.counts.curricularAtomic === landscape.curricularAtomicCount, 'Curricular denominator changed')
  assert(semantic.counts.total === canonical.goals.length, 'Semantic ledger count differs from the catalog')

  const after = { canonical: serialize(canonical), semantic: serialize(semantic) }
  const changed = after.canonical !== before.canonical || after.semantic !== before.semantic
  if (write && changed) {
    writeFileSync(resolve(root, landscape.canonicalPath), after.canonical)
    writeFileSync(resolve(root, landscape.semanticPath), after.semantic)
  } else {
    assert(!changed, `${landscape.canonicalPath} or its semantic ledger differs from the assessment sources; run with --write`)
  }
  report.push({ landscape: landscape.canonicalPath, status: write && changed ? 'written' : 'checked' })
}
console.log(JSON.stringify(report, null, 2))
