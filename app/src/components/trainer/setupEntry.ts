import type { CourseWish } from '../../utils/courseWish'

/** One question per screen, as for the learners. `who` closes the way, `linked` is the way for somebody who has a SkillPilot ID already. */
const STEPS = ['course', 'more', 'subject', 'land', 'level', 'duration', 'who', 'linked'] as const
export type SetupStep = (typeof STEPS)[number]

/**
 * What an entry of the browser history says. Every answer adds one, so the back button leads to the question before. `depth` counts the
 * entries that lie between this screen and the page where the way began. Names that have been typed never go into the history.
 */
export interface SetupEntry {
  step: SetupStep
  wish?: CourseWish
  /** The name of the chosen part of another curriculum. The list of curricula does not know it. */
  part?: string
  depth: number
  /** The way began on the page to which it returns. */
  returns?: boolean
}

const STATE_KEY = 'trainerSetup'
export const setupState = (entry: SetupEntry) => ({ [STATE_KEY]: entry })
export function readSetupEntry(state: unknown): SetupEntry | undefined {
  const entry = (state as { [STATE_KEY]?: SetupEntry } | null)?.[STATE_KEY]
  return entry && STEPS.includes(entry.step) ? entry : undefined
}
