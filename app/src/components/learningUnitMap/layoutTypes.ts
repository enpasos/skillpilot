/** The size of a box with up to three title lines and the meta line. A board with a longer title gets higher boxes (`boardBoxSize`). */
export const NODE_WIDTH = 220
export const NODE_HEIGHT = 88
/** A board with more boxes is explored by moving over it, not read at a glance. */
export const OVERVIEW_BOX_LIMIT = 16
/** The part of a box that a picture from its inside takes from the title, and the width of a box that shows one. */
export const PICTURE_WIDTH = 58
export const PICTURED_NODE_WIDTH = 260
/** On a phone the boxes of the single column use the width of the screen. */
export const NARROW_NODE_SIZE = { width: 272, height: 78 }

/** Every box of one board has the same size. */
export type LearningBoxSize = { width: number; height: number; titleLines: number }

export type LayoutDirection = 'RIGHT' | 'DOWN'
export type LayoutPoint = { x: number; y: number }
export type LayoutPortSide = 'WEST' | 'EAST' | 'NORTH' | 'SOUTH'

/** Port coordinates are relative to the card, and denote the connection point. */
export type LayoutPort = LayoutPoint & { id: string; side: LayoutPortSide }

export type LearningLayoutEdge = {
  id: string
  source: string
  target: string
  sourceHandle: string
  targetHandle: string
  points: LayoutPoint[]
  /**
   * Unit maps only: a Rückgriff laid out along the declared order. `source`
   * and `target` follow the layout; the relation runs from target to source,
   * so its arrowhead belongs at the start of the route.
   */
  reversed?: true
}

export type LearningScopeLayout = {
  positions: Record<string, LayoutPoint>
  ports: Record<string, LayoutPort[]>
  edges: LearningLayoutEdge[]
  width: number
  height: number
  /** The board is long enough for several rows, so wrapping can be switched on and off. */
  wrappable?: true
}

export type LearningLayoutOptions = {
  nodeWidth?: number
  nodeHeight?: number
  /** A long board from left to right continues in further rows; `false` keeps it in one row. Default: on. */
  wrap?: boolean
  /** A phone shows a board from top to bottom as one column in learning order. */
  singleColumn?: boolean
}
