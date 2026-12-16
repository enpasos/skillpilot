// Repository curriculum IDs: the package-consumer build replaces this module
// with `src/packageConsumer/learnerUnitMapPreviewSubjects.ts` (see vite.config.ts).

export { UNIT_MAP_LEARNING_MATERIALS } from '../unitLearningMaterial'
export const MATHEMATICS_LANDSCAPE_ID = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
export const PHYSICS_LANDSCAPE_ID = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
/** The unit map preview covers these subjects only, identified by landscape ID. */
export const UNIT_MAP_PREVIEW_SUBJECT_IDS: readonly string[] = [MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID]
/** A course that declares a learning unit for every atomic goal gets the map from its own data,
 * without an entry in the list above. */
export const UNIT_MAP_INCLUDES_DECLARED_UNIT_COURSES: boolean = true

// Match the partial mechanics-deck offers in SrsCardScope. The server
// checks the learner's actual release and recall state when practice starts.
const mechanicsDeck = '9f2f5ab8-0ae4-5792-b831-82a05af5895c'
const measurePosition = 'ce431132-dfc4-42c2-aff6-bd72035190f8'
const motionGoals = [
  measurePosition, '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', '1e459a1b-4159-5049-84eb-9928129c1610',
]
const stoppingGoals = [...motionGoals, '4a2bf015-052b-4af0-aed7-324259fa1a8a']
export const UNIT_MAP_DECK_ORIGINS = [
  { deckId: mechanicsDeck, viewId: 'de-sl-gym-seki-physics', goalIds: [measurePosition] },
  { deckId: mechanicsDeck, viewId: 'de-sn-gym-seki-physics', goalIds: motionGoals },
  { deckId: mechanicsDeck, viewId: 'de-st-gym-seki-physics', goalIds: motionGoals },
  { deckId: mechanicsDeck, viewId: 'de-bw-gym-seki-physics', goalIds: stoppingGoals },
  { deckId: mechanicsDeck, viewId: 'de-bw-gym-physics-gk', goalIds: stoppingGoals },
  { deckId: mechanicsDeck, viewId: 'de-bw-gym-physics-lk', goalIds: stoppingGoals },
  { deckId: mechanicsDeck, viewId: 'merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk', goalIds: stoppingGoals },
  { deckId: mechanicsDeck, viewId: 'merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk', goalIds: stoppingGoals },
]
