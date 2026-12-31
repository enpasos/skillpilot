/** The filters of the choice of courses last for this visit: whoever comes back from a course finds the same choice. */
const COURSE_FILTER_KEY = 'skillpilot_map_courses'
export interface CourseFilter { subject: string | null; level: string | null }
export const readCourseFilter = (): CourseFilter => {
  try {
    const [subject, level] = JSON.parse(sessionStorage.getItem(COURSE_FILTER_KEY) ?? '[]') as unknown[]
    return { subject: typeof subject === 'string' ? subject : null, level: typeof level === 'string' ? level : null }
  } catch { return { subject: null, level: null } }
}
export const writeCourseFilter = ({ subject, level }: CourseFilter) => {
  try { sessionStorage.setItem(COURSE_FILTER_KEY, JSON.stringify([subject, level])) } catch { /* The choice then lasts until the page is left. */ }
}
