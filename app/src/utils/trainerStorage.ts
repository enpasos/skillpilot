import type { ClassSession } from '../trainerTypes'
import { clearLegacyTeacherSupervisionBrowserCredentials, EXISTING_LEARNER_LINKING_ENABLED, removeUnsupportedTeacherSessionsFromBrowserStorage } from './existingLearnerClass'
import type { SetupChange } from './trainerCourse'
import { migrateTrainerClassSession } from './trainerLandscapeContext'

const COURSES = 'skillpilot_classes', SETUPS = 'skillpilot_trainer_setups', ACTIVE_COURSE = 'skillpilot_active_class', STEPS = 'skillpilot_trainer_steps', STEPS_KEPT = 300

const storedEntries = (): unknown[] | null => {
  const stored: unknown = JSON.parse(localStorage.getItem(COURSES) ?? 'null')
  return Array.isArray(stored) ? stored : null
}

/** A stored course, brought to the present curricula. Nothing when the entry is damaged. */
function readCourse(stored: unknown): ClassSession | undefined {
  const { id, name, landscapeId, students } = (stored ?? {}) as Partial<ClassSession>
  if (![id, name, landscapeId].every(text => typeof text === 'string') || !Array.isArray(students) || students.some(student => typeof student?.id !== 'string' || typeof student.name !== 'string')) return undefined
  try {
    return migrateTrainerClassSession(stored as ClassSession)
  } catch (error) {
    console.warn('Could not read a class', error)
    return undefined
  }
}

/** The teacher's courses of this browser. Older ones are brought to the present curricula. */
export function loadStoredCourses(): ClassSession[] {
  try {
    const stored = storedEntries()
    if (!stored) {
      clearLegacyTeacherSupervisionBrowserCredentials()
      return []
    }
    const entries = removeUnsupportedTeacherSessionsFromBrowserStorage(stored, EXISTING_LEARNER_LINKING_ENABLED), courses = entries.flatMap(entry => readCourse(entry) ?? [])
    // A full storage does not hide the courses. They are brought up to date again at the next visit.
    if (JSON.stringify(courses) !== JSON.stringify(entries.filter(readCourse))) storeCourses(courses)
    return courses
  } catch (error) {
    console.warn('Could not load classes', error)
    return []
  }
}

/**
 * False when this browser cannot store them, for example because its storage is full. A damaged entry hides no other course and stays as
 * it is, because it can hold the only copy of SkillPilot IDs.
 */
export function storeCourses(courses: readonly ClassSession[]): boolean {
  try {
    localStorage.setItem(COURSES, JSON.stringify([...courses, ...(storedEntries() ?? []).filter(entry => !readCourse(entry))]))
    return true
  } catch (error) {
    console.warn('Could not save classes', error)
    return false
  }
}

/** Another tab of this browser can change the courses, too. */
export function onCoursesChangedElsewhere(follow: () => void): () => void {
  const read = ({ key }: StorageEvent) => { if (key === COURSES || key === null) follow() }
  window.addEventListener('storage', read)
  return () => window.removeEventListener('storage', read)
}

export function loadActiveCourseId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_COURSE)
  } catch {
    return null
  }
}

export function storeActiveCourseId(id: string | null) {
  try {
    if (id) localStorage.setItem(ACTIVE_COURSE, id)
    else localStorage.removeItem(ACTIVE_COURSE)
  } catch (error) {
    console.warn('Could not save active class', error)
  }
}

const loadSteps = (): [step: string, courseId: string][] => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STEPS) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

/** The course that a step in the history of this tab has shown. */
export const loadCourseOfStep = (step: string): string | undefined => loadSteps().find(([known]) => known === step)?.[1]

export function storeCourseOfStep(step: string, courseId: string) {
  try {
    sessionStorage.setItem(STEPS, JSON.stringify([...loadSteps().filter(([known]) => known !== step), [step, courseId]].slice(-STEPS_KEPT)))
  } catch (error) {
    console.warn('Could not remember the course of a step', error)
  }
}

/** What SkillPilot IDs still have to get, each with its changes in their order. A reload in between loses none of them. */
export function loadOpenSetups(): [id: string, changes: SetupChange[]][] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SETUPS) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

/** Without changes nothing is left to do for this ID. */
export function storeOpenSetup(id: string, changes: readonly SetupChange[] = []) {
  const others = loadOpenSetups().filter(([known]) => known !== id), all = changes.length ? [...others, [id, changes]] : others
  try {
    if (all.length) localStorage.setItem(SETUPS, JSON.stringify(all))
    else localStorage.removeItem(SETUPS)
  } catch (error) {
    console.warn('Could not remember the setup of a SkillPilot ID', error)
  }
}
