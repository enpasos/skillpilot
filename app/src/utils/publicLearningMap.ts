/**
 * „Lernkarte erkunden“: the Cockpit without signing in. It shows a course with its learning map and its goals, and it
 * neither reads nor writes anything about a learner. Every other curriculum opens in the explorer.
 */
const LINEAR_ALGEBRA_LANDSCAPE_ID = '3bdc6a37-9468-50ab-aee4-0a6180db477b'

const PUBLIC_MAP_LANDSCAPE_IDS: ReadonlySet<string> = new Set([LINEAR_ALGEBRA_LANDSCAPE_ID])

/** Opens the learning map at once instead of the goal behind it. */
const OPEN_MAP_PARAMETER = 'map'

export const PUBLIC_LEARNING_MAP_PATH = `/explorer?l=${LINEAR_ALGEBRA_LANDSCAPE_ID}&${OPEN_MAP_PARAMETER}=1`

/** The start page with the choice of all curricula. */
export const CURRICULUM_CHOICE_PATH = '/?choose=explorer'

export const asksForCurriculumChoice = (search: string) => new URLSearchParams(search).get('choose') === 'explorer'

export const hasPublicLearningMap = (search: string) =>
  PUBLIC_MAP_LANDSCAPE_IDS.has(new URLSearchParams(search).get('l') ?? '')

export const opensLearningMapAtOnce = (search: string) => new URLSearchParams(search).get(OPEN_MAP_PARAMETER) === '1'

export const withoutOpenMapParameter = (search: string) => {
  const params = new URLSearchParams(search)
  params.delete(OPEN_MAP_PARAMETER)
  const rest = params.toString()
  return rest && `?${rest}`
}
