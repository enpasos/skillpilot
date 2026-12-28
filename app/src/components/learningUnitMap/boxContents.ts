import { OVERVIEW_BOX_LIMIT } from './layoutTypes'
import type { LearningMapEntry, LearningMapFixture } from './types'

/** What a box tells about its inside: the names of what it holds, and a picture from there. */
export type BoxContent = { topics: string[]; picture?: string }

/** A unit, a section or a learning goal. An entry into a course, a card deck and an assessment keep to their sign. */
const isTopic = ({ kind, preparation }: LearningMapEntry) => !preparation && (kind === 'unit' || kind === 'cluster' || kind === 'goal')

/**
 * The inside of every box of a board that is read at a glance. A goal shows its own picture, a unit the first one of its
 * goals that no other box of the board shows. The names stand in the order of the board they lie on, and only where most
 * boxes hold units themselves: a half-year says nothing about its content, the title of a building block does.
 */
export function boardBoxContents(fixture: LearningMapFixture, scopeId: string, getPicture: (goalId: string) => string | undefined): ReadonlyMap<string, BoxContent> {
  const ids = (fixture.entries[scopeId]?.children ?? []).filter(id => fixture.entries[id])
  if (ids.length > OVERVIEW_BOX_LIMIT) return new Map()
  const units = ids.filter(id => fixture.entries[id].kind === 'unit' || fixture.entries[id].kind === 'cluster')
  const named = units.filter(id => fixture.entries[id].children?.some(child => fixture.entries[child]?.children?.length)).length * 2 > units.length
  const shown = new Set<string>()
  const picturesIn = (id: string, seen: Set<string>): string[] => {
    const entry = fixture.entries[id]
    if (!entry || seen.has(id)) return []
    seen.add(id)
    const picture = getPicture(id)
    return entry.children?.length ? entry.children.flatMap(child => picturesIn(child, seen)) : picture ? [picture] : []
  }
  return new Map(ids.map(id => {
    const { children = [], orientationGoalId } = fixture.entries[id], pictures = isTopic(fixture.entries[id]) ? picturesIn(id, new Set()) : []
    const picture = pictures.find(url => !shown.has(url)) ?? pictures[0]
    if (picture) shown.add(picture)
    return [id, { picture, topics: !named ? [] : children.flatMap(child => child !== orientationGoalId && fixture.entries[child] && isTopic(fixture.entries[child])
      ? fixture.entries[child].title : []) }]
  }))
}
