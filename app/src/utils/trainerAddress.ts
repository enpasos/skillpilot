/** The pages of a course. `plan` and `goals` need the curriculum, the others do not load it. */
export const COURSE_VIEWS = ['learners', 'keys', 'plan', 'goals', 'edit'] as const
export type CourseView = (typeof COURSE_VIEWS)[number]
export type TrainerPage = 'courses' | 'new' | CourseView

/** Which page the address names. An address with a goal and without a page is an older link to the learning goals. */
export function trainerPage(search: URLSearchParams, routeGoalId: string): TrainerPage {
  const view = COURSE_VIEWS.find(name => name === search.get('view'))
  return search.has('new') ? 'new' : view ?? (routeGoalId ? 'goals' : 'courses')
}

/**
 * The browser has a new address at once, and the page that belongs to it is drawn a moment later. In between the page still knows the
 * address before. What it does by itself then must not take back what the teacher has just chosen.
 */
export const isLatestAddress = (address: string) => {
  const { origin, pathname, search } = window.location, known = new URL(address, origin)
  return known.pathname === pathname && known.search === search
}

/** The page that the browser is on its way to. A click counts from there: a second one on the same page is no further step. */
export const latestPage = () => trainerPage(new URLSearchParams(window.location.search), window.location.pathname.split('/')[2] ?? '')

/** The address of a page that needs no curriculum. One that is loaded already stays, so the way back to the plan is short. */
export function courseAddress(view: Exclude<CourseView, 'plan' | 'goals'>, search: URLSearchParams, landscapeId: string): string {
  const next = new URLSearchParams()
  if (landscapeId && search.get('l') === landscapeId) for (const key of ['l', 'f']) {
    const value = search.get(key)
    if (value) next.set(key, value)
  }
  next.set('view', view)
  return `/trainer?${next}`
}
