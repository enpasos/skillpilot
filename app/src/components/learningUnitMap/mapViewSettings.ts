import type { LayoutDirection } from './layoutTypes'

const DIRECTION_KEY = 'skillpilot_map_direction'
const WRAP_KEY = 'skillpilot_map_wrap'
const QUESTION_KEY = 'skillpilot_map_question'
const COMICS_KEY = 'skillpilot_map_comics'

const read = (key: string) => {
  try { return localStorage.getItem(key) } catch { return null }
}
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value) } catch { /* The choice then lasts for this visit. */ }
}

/** The direction the learner chose in this browser; without a choice the screen decides. */
export const readMapDirection = (): LayoutDirection | null => {
  const stored = read(DIRECTION_KEY)
  return stored === 'RIGHT' || stored === 'DOWN' ? stored : null
}
export const writeMapDirection = (direction: LayoutDirection) => write(DIRECTION_KEY, direction)

/** Long boards continue in further rows unless the learner switched that off. */
export const readMapWrap = () => read(WRAP_KEY) !== 'off'
export const writeMapWrap = (wrap: boolean) => write(WRAP_KEY, wrap ? 'on' : 'off')

/** The big question and the idea comics stand beside the map unless the learner hid them to give the map the space. */
export const readMapQuestion = () => read(QUESTION_KEY) !== 'off'
export const writeMapQuestion = (shown: boolean) => write(QUESTION_KEY, shown ? 'on' : 'off')
export const readMapComics = () => read(COMICS_KEY) !== 'off'
export const writeMapComics = (shown: boolean) => write(COMICS_KEY, shown ? 'on' : 'off')
