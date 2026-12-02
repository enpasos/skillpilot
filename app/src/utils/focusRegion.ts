import type { FocusRegion } from '../components/goalKindMarks'

export type { FocusRegion } from '../components/goalKindMarks'

/**
 * Where every entry of one hierarchy lies relative to the learning focus (docs/concept/skill-graph/goal-marks.md,
 * section 5). `contains` is an entry above the focus; it is drawn as without a focus. Empty while no focus is set.
 */
export type FocusRegionMap = ReadonlyMap<string, FocusRegion | 'contains'>

/**
 * The focus region over one hierarchy: an entry is inside when it, or an entry above it, belongs to the focus or
 * represents it (`representativeIds`, the tree's visible stand-ins for a focus the view does not show); it contains
 * the focus when an entry below it is inside, and it is outside otherwise. Display only: it reads the focus and the
 * hierarchy and writes nothing.
 */
export function buildFocusRegions(rootIds: Iterable<string>, childrenByParent: ReadonlyMap<string, readonly string[]>,
  focusIds: ReadonlySet<string>, representativeIds: ReadonlySet<string> = new Set()): Map<string, FocusRegion | 'contains'> {
  const regions = new Map<string, FocusRegion | 'contains'>()
  if (focusIds.size === 0) return regions
  const roots = [...rootIds]
  // Everything below a focus entry is inside, whichever path reaches it.
  const inside = new Set<string>()
  const reached = new Set<string>()
  const stack: [string, boolean][] = roots.map(id => [id, false])
  while (stack.length) {
    const [id, parentInside] = stack.pop()!
    const isInside = parentInside || focusIds.has(id) || representativeIds.has(id)
    if (isInside ? inside.has(id) : reached.has(id)) continue
    reached.add(id)
    if (isInside) inside.add(id)
    for (const child of childrenByParent.get(id) ?? []) stack.push([child, isInside])
  }
  const containsFocus = new Map<string, boolean>()
  const contains = (id: string): boolean => {
    const known = containsFocus.get(id)
    if (known !== undefined) return known
    containsFocus.set(id, false)
    const result = (childrenByParent.get(id) ?? []).some(child => inside.has(child) || contains(child))
    containsFocus.set(id, result)
    return result
  }
  for (const id of reached) regions.set(id, inside.has(id) ? 'inside' : contains(id) ? 'contains' : 'outside')
  return regions
}

/** An entry's region for its presentation: none while no focus is set and on an entry that contains the focus. */
export function focusRegionOf(regions: FocusRegionMap | undefined, id: string): FocusRegion | undefined {
  const region = regions?.get(id)
  return region === 'contains' ? undefined : region
}
