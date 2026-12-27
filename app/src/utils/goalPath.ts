/**
 * The whole path to a learning goal: every goal that leads to it, drawn from the foundations down to the goal. The
 * longest chain of prerequisites is its spine; every other goal joins the spine at the step that needs it first.
 */
export interface GoalPathGoal {
  id: string
  title: string
  description: string
  /** Key of the subject in `subjects`. */
  subject: string
  /** Index in `stages`: when the course teaches the goal. Absent where the course gives it no place. */
  stage?: number
  /** The learning unit that teaches the goal. */
  unit?: string
  /** An opening ("Warum Physik?") is confirmed, not learned; it stands at the start of a subject. */
  opening?: boolean
  image?: { url: string; alt: string }
  requires: string[]
}

export interface GoalPathData {
  goalId: string
  /** The address that can be sent, without the host. */
  address: string
  /** The learning map around the goal, without the host. */
  mapAddress?: string
  subjects: { id: string; title: string }[]
  stages: { id: string; title: string }[]
  /** The stages are school years and semesters, not the parts of a course. */
  timed?: boolean
  goals: GoalPathGoal[]
}

export interface GoalPathStep {
  goal: GoalPathGoal
  onSpine: boolean
  /** 0 is the first row. */
  row: number
  /** The step of the spine that needs this goal first; for a goal on the spine its own. */
  spineStep: number
}

export interface GoalPathBand { stage?: number; firstRow: number; rows: number }

export interface GoalPath {
  goal: GoalPathGoal
  steps: ReadonlyMap<string, GoalPathStep>
  spine: string[]
  bands: GoalPathBand[]
  rowCount: number
  /** Direct needs within the path, both ways. */
  needs: ReadonlyMap<string, readonly string[]>
  neededBy: ReadonlyMap<string, readonly string[]>
}

/** Everything a goal needs, itself included, in the given direction. */
export function pathClosure(start: string, next: ReadonlyMap<string, readonly string[]>): Set<string> {
  const found = new Set([start])
  for (const id of found) for (const other of next.get(id) ?? []) found.add(other)
  return found
}

/** `sideCapacity` is how many goals beside the spine one row holds. */
export function buildGoalPath(data: GoalPathData, sideCapacity: number): GoalPath | null {
  const byId = new Map(data.goals.map(goal => [goal.id, goal]))
  const goal = byId.get(data.goalId)
  if (!goal) return null
  const needs = new Map(data.goals.map(entry => [entry.id, [...new Set(entry.requires)].filter(id => byId.has(id) && id !== entry.id)]))
  const neededBy = new Map<string, string[]>(data.goals.map(entry => [entry.id, []]))
  for (const [id, ids] of needs) for (const need of ids) neededBy.get(need)!.push(id)

  // Foundations first. A cycle cannot be drawn as a path; the catalogs have none.
  const order: string[] = [], open = new Map([...needs].map(([id, ids]) => [id, ids.length]))
  const ready = data.goals.filter(entry => !open.get(entry.id)).map(entry => entry.id)
  for (let index = 0; index < ready.length; index++) {
    order.push(ready[index])
    for (const next of neededBy.get(ready[index])!) {
      open.set(next, open.get(next)! - 1)
      if (!open.get(next)) ready.push(next)
    }
  }
  if (order.length !== data.goals.length) return null

  const depth = new Map<string, number>()
  for (const id of order) depth.set(id, 1 + Math.max(0, ...needs.get(id)!.map(need => depth.get(need)!)))

  const spine = [goal.id]
  for (;;) {
    const here = byId.get(spine[0])!
    // Between equally long ways the one in the same subject reads as one story.
    const next = [...needs.get(here.id)!].sort((left, right) => depth.get(right)! - depth.get(left)!
      || Number(byId.get(right)!.subject === here.subject) - Number(byId.get(left)!.subject === here.subject)
      || left.localeCompare(right))[0]
    if (!next) break
    spine.unshift(next)
  }
  const spineStep = new Map(spine.map((id, index) => [id, index]))
  // Every goal needs a place in time. One without its own, and an opening, stands with the first goal that needs it;
  // no goal stands later than what builds on it.
  const time = new Map<string, number>(), last = data.stages.length
  for (const id of [...order].reverse()) {
    const entry = byId.get(id)!, later = neededBy.get(id)!
    const latest = later.length ? Math.min(...later.map(next => time.get(next)!)) : last
    time.set(id, entry.stage === undefined || entry.opening ? latest : Math.min(entry.stage, latest))
    if (!spineStep.has(id)) spineStep.set(id, Math.min(...later.map(next => spineStep.get(next)!)))
  }

  // Each stage is filled from its end: a goal stands as late as possible, just above what needs it.
  const steps = new Map<string, GoalPathStep>(), onSpine = new Set(spine), bands: GoalPathBand[] = []
  let below = 0
  for (const stage of [...new Set(time.values())].sort((left, right) => right - left)) {
    const waiting = new Set(order.filter(id => time.get(id) === stage))
    const first = below
    while (waiting.size) {
      const free = [...waiting].filter(id => neededBy.get(id)!.every(next => !waiting.has(next)))
      const row = [...free.filter(id => onSpine.has(id)),
        ...free.filter(id => !onSpine.has(id)).sort((left, right) => spineStep.get(right)! - spineStep.get(left)!
          || depth.get(right)! - depth.get(left)! || left.localeCompare(right)).slice(0, sideCapacity)]
      for (const id of row) {
        waiting.delete(id)
        steps.set(id, { goal: byId.get(id)!, onSpine: onSpine.has(id), row: below, spineStep: spineStep.get(id)! })
      }
      below++
    }
    bands.unshift({ stage: stage < last ? stage : undefined, firstRow: first, rows: below - first })
  }
  // Counted from the goal up to here; the drawing counts from the top.
  for (const step of steps.values()) step.row = below - 1 - step.row
  for (const band of bands) band.firstRow = below - band.firstRow - band.rows
  return { goal, steps, spine, bands, rowCount: below, needs, neededBy }
}

/**
 * A place for every goal in the picture, `-1` to `1` around the middle. The spine winds gently; every other goal stands
 * near what needs it, so that the lines stay short, and keeps its distance from the others in its row.
 */
export function placeGoals(path: GoalPath, gap: number): Map<string, number> {
  const winding = (row: number) => 0.13 * Math.sin((row / Math.max(1, path.rowCount - 1)) * Math.PI * 3.2)
  const rows: string[][] = Array.from({ length: path.rowCount }, () => [])
  for (const { goal, row } of path.steps.values()) rows[row].push(goal.id)
  const x = new Map<string, number>()
  const isSpine = (id: string) => path.steps.get(id)!.onSpine
  const mean = (ids: readonly string[]) => ids.reduce((sum, id) => sum + x.get(id)!, 0) / ids.length
  // The two sides fill evenly: what joins the spine alternates between left and right and moves out with its distance.
  let side = 1
  for (let row = path.rowCount - 1; row >= 0; row--) {
    for (const id of rows[row].sort()) {
      if (isSpine(id)) { x.set(id, winding(row)); continue }
      const later = path.neededBy.get(id)!, beside = later.filter(next => !isSpine(next))
      x.set(id, beside.length ? mean(beside) : mean(later) + (side = -side) * gap * 1.6)
    }
    spread(rows[row], row)
  }
  function spread(ids: string[], row: number) {
    const center = winding(row), fixed = ids.some(isSpine)
    for (const sign of [-1, 1]) {
      let previous = center + (fixed ? 0 : -sign * gap / 2)
      for (const id of ids.filter(id => !isSpine(id) && (x.get(id)! >= center ? 1 : -1) === sign)
        .sort((left, right) => sign * (x.get(left)! - x.get(right)!) || left.localeCompare(right))) {
        const place = sign * Math.max(sign * x.get(id)!, sign * previous + gap)
        x.set(id, place)
        previous = place
      }
    }
  }
  for (let round = 0; round < 14; round++) for (const row of round % 2 ? [...rows.keys()] : [...rows.keys()].reverse()) {
    for (const id of rows[row]) if (!isSpine(id)) {
      const near = [...path.needs.get(id)!, ...path.neededBy.get(id)!, ...path.neededBy.get(id)!]
      x.set(id, x.get(id)! * 0.45 + mean(near) * 0.55)
    }
    spread(rows[row], row)
  }
  const reach = Math.max(0.3, ...[...x.values()].map(Math.abs))
  return new Map([...x].map(([id, value]) => [id, value / reach]))
}

export type GoalNeeds = ReadonlyMap<string, { requires?: readonly string[] | null; contains?: readonly string[] | null }>

/** How many goals lead to a goal, read from goals already at hand; `null` where one of them is not among these. */
export function countLeadingGoals(goals: GoalNeeds, goalId: string): number | null {
  if (goals.get(goalId)?.contains?.length) return 0
  const needed = new Set([goalId])
  for (const id of needed) {
    const goal = goals.get(id)
    if (!goal) return null
    for (const need of goal.requires ?? []) needed.add(need)
  }
  return needed.size - 1
}
