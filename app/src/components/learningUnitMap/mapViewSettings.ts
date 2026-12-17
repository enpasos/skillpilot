import type { LayoutDirection } from './layoutTypes'

const DIRECTION_KEY = 'skillpilot_map_direction'
const WRAP_KEY = 'skillpilot_map_wrap'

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
