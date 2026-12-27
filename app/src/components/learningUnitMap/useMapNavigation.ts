import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { getViewportForBounds, useReactFlow, useStoreApi, type OnMove, type Viewport } from '@xyflow/react'
import type { LearningMapFixture } from './types'
import { defaultMapScopePath, mapEntryPath, validMapScopePath } from './mapEntryPath'
import { NODE_HEIGHT, NODE_WIDTH, OVERVIEW_BOX_LIMIT, type LayoutDirection } from './layoutTypes'

type Phase = 'idle' | 'leaving' | 'entering'

/** How a board is drawn; every arrangement of a scope keeps a camera of its own. */
export interface MapArrangement {
  direction: LayoutDirection
  /** Tells the arrangements of one scope apart, see `mapViewKey`. */
  key: string
  /** The drawn width of a board from top to bottom, once it is laid out. */
  columnWidth?: number
  /** The drawn width of a board in several rows: the arrows between the rows run outside its boxes. */
  wrappedWidth?: number
  /** The big questions stand in a row of their own above the board, beside the button to the level above. */
  questionRow?: boolean
}
export const mapViewKey = (scopeId: string, arrangement: Pick<MapArrangement, 'key'>) => `${scopeId}:${arrangement.key}`

/** Below the top level the button to the level above stands in the corner of the board. */
export const UP_BUTTON_MARGIN = 60
const fitMargins = (belowTop: boolean) => ({ top: belowTop ? `${UP_BUTTON_MARGIN}px` as const : '28px' as const,
  bottom: '28px' as const, left: '2%' as const, right: '2%' as const })
/** A board drawn smaller than this is not readable. */
const READABLE_ZOOM = 0.6

/** Camera history belongs to a scope, never to its individual visible nodes. */
export function useMapNavigation(fixture: LearningMapFixture, reducedMotion: boolean,
  layoutScopeKey: string | null, arrangement: MapArrangement, initialScopeId?: string, active = true,
  focusBoundaryRef?: RefObject<HTMLElement | null>, focusSurfaceRef?: RefObject<HTMLElement | null>,
  overviewScopes?: ReadonlySet<string>, onScopeEnter?: (scopeId: string) => void) {
  const { direction, columnWidth, wrappedWidth, questionRow } = arrangement
  const flow = useReactFlow()
  const store = useStoreApi()
  // Until the learner navigates, the map follows the fixture's start board (the root, or the
  // single top-level declared unit of a course); going up from there reaches the root.
  const [requestedPath, setPath] = useState<string[] | null>(() => {
    const requested = initialScopeId ? mapEntryPath(fixture, initialScopeId) : null
    return requested && fixture.entries[requested[requested.length - 1]]?.children?.length ? requested : null
  })
  // Validate synchronously: a projection may temporarily omit the current scope.
  // Retain its saved path/cameras so an unchanged scope can return after hydration.
  const path = useMemo(() => validMapScopePath(fixture, requestedPath ?? defaultMapScopePath(fixture)), [fixture, requestedPath])
  const [phase, setPhase] = useState<Phase>('entering')
  const [zoom, setZoom] = useState(1)
  const cameras = useRef(new Map<string, Viewport>())
  const busy = useRef(true)
  const epoch = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const restoreMapFocus = useRef(false)
  const scopeId = path[path.length - 1]
  const viewKey = mapViewKey(scopeId, arrangement)
  const belowTop = path.length > 1
  const upButtonOverBoard = belowTop && !(questionRow && fixture.entries[scopeId]?.question)
  const overview = overviewScopes?.has(scopeId) === true
  const layoutReady = active && layoutScopeKey === viewKey
  const cameraTarget = useMemo(() => layoutReady ? { fixture, viewKey, overview, reducedMotion } : null,
    [layoutReady, fixture, viewKey, overview, reducedMotion])
  const [placedTarget, setPlacedTarget] = useState<typeof cameraTarget>(null)

  /** The camera that shows the whole board with the arrows between its rows. */
  const wholeBoard = useCallback((minZoom: number) => {
    const { width, height } = store.getState()
    const boxes = flow.getNodesBounds(flow.getNodes())
    const narrow = window.matchMedia('(max-width: 760px)').matches
    return getViewportForBounds(wrappedWidth ? { ...boxes, x: 0, width: wrappedWidth } : boxes, width, height,
      minZoom, 1.1, fitMargins(upButtonOverBoard && !narrow))
  }, [flow, store, upButtonOverBoard, wrappedWidth])
  /** The view that asked to be fitted while its board was still being arranged; the fit follows once the board stands. */
  const fitWhenPlaced = useRef<string | null>(null)
  const fitLevel = useCallback(() => {
    if (busy.current) fitWhenPlaced.current = viewKey
    else void flow.setViewport(wholeBoard(0.08), { duration: reducedMotion ? 0 : 200 })
  }, [flow, wholeBoard, reducedMotion, viewKey])

  useEffect(() => {
    const version = ++epoch.current
    if (!cameraTarget) {
      busy.current = true
      return
    }
    const { fixture, viewKey, overview, reducedMotion } = cameraTarget
    let innerFrame = 0
    const frame = requestAnimationFrame(() => {
      setPhase('entering')
      innerFrame = requestAnimationFrame(async () => {
        const saved = cameras.current.get(viewKey)
        if (saved) await flow.setViewport(saved, { duration: 0 })
        else {
          const nodes = flow.getNodes()
          const { width, height } = store.getState()
          const narrow = window.matchMedia('(max-width: 760px)').matches
          const introductionId = fixture.entries[scopeId]?.orientationGoalId
          const introduction = introductionId ? flow.getNode(introductionId) : undefined
          const wholeZoom = () => wholeBoard(0).zoom
          const overviewWouldCrop = introduction && width > 0 && height > 0 && wholeZoom() < 0.35
          const anchor = narrow || (!overview && nodes.length > OVERVIEW_BOX_LIMIT && wholeZoom() < READABLE_ZOOM) || overviewWouldCrop
          const first = anchor && (introduction ?? nodes.find(node => fixture.entries[node.id]?.children?.length) ?? nodes[0])
          if (columnWidth && width > 0 && (narrow || columnWidth * READABLE_ZOOM <= width)) {
            // From top to bottom: the whole board where it stays readable, otherwise its beginning in the full width.
            const boardHeight = flow.getNodesBounds(nodes).height
            const whole = (height - 40) / boardHeight
            const zoom = Math.min(1.1, Math.max(READABLE_ZOOM, (width - 8) / columnWidth), !narrow && whole >= 0.75 ? whole : Infinity)
            const top = Math.max(upButtonOverBoard && !narrow ? UP_BUTTON_MARGIN : 16, Math.min((height - boardHeight * zoom) / 3, 60))
            await flow.setViewport({ x: Math.max(4, (width - columnWidth * zoom) / 2), y: top, zoom }, { duration: 0 })
          } else if (first) {
            const centerX = first.position.x + (first.width ?? NODE_WIDTH) / 2
            const centerY = first.position.y + (first.height ?? NODE_HEIGHT) / 2
            if (introduction || (nodes.length > OVERVIEW_BOX_LIMIT && width > 760)) {
              await flow.setViewport(direction === 'RIGHT'
                ? { x: 36 - first.position.x, y: height / 2 - centerY, zoom: 1 }
                : { x: width / 2 - centerX, y: 36 - first.position.y, zoom: 1 }, { duration: 0 })
            } else await flow.setCenter(centerX, centerY, { zoom: 1, duration: 0 })
          } else await flow.setViewport(wholeBoard(0.35), { duration: 0 })
        }
        if (version !== epoch.current) return
        cameras.current.set(viewKey, flow.getViewport())
        setZoom(flow.getZoom())
        timer.current = setTimeout(() => {
          if (version !== epoch.current) return
          if (restoreMapFocus.current && active) {
            const focused = document.activeElement
            // A removed map node must not strand keyboard navigation on body.
            // A learner who moved to the original answer/settings keeps focus.
            if (!focused || focused === document.body || !focused.isConnected) {
              focusSurfaceRef?.current?.focus({ preventScroll: true })
            }
          }
          restoreMapFocus.current = false
          busy.current = false
          setPlacedTarget(cameraTarget)
          setPhase('idle')
          const fitNow = fitWhenPlaced.current === viewKey
          fitWhenPlaced.current = null
          if (fitNow) void flow.setViewport(wholeBoard(0.08), { duration: reducedMotion ? 0 : 200 })
        }, reducedMotion ? 0 : 150)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(innerFrame)
      clearTimeout(timer.current)
    }
  }, [cameraTarget, flow, store, direction, columnWidth, wholeBoard, upButtonOverBoard, scopeId, active, focusSurfaceRef])

  const navigate = useCallback((nextPath: string[], towardId?: string, explicit = true) => {
    if (busy.current || nextPath[nextPath.length - 1] === scopeId) return
    if (explicit) onScopeEnter?.(nextPath[nextPath.length - 1])
    restoreMapFocus.current = !!focusBoundaryRef?.current?.contains(document.activeElement)
    cameras.current.set(viewKey, flow.getViewport())
    busy.current = true
    setPhase('leaving')
    if (towardId && !reducedMotion) {
      const node = flow.getNode(towardId)
      if (node) void flow.setCenter(node.position.x + (node.width ?? NODE_WIDTH) / 2,
        node.position.y + (node.height ?? NODE_HEIGHT) / 2, {
        zoom: Math.min(2.5, flow.getZoom() * 1.3), duration: 160,
      })
    }
    timer.current = setTimeout(() => {
      setPhase('entering')
      setPath(nextPath)
    }, reducedMotion ? 0 : 170)
  }, [flow, reducedMotion, scopeId, viewKey, focusBoundaryRef, onScopeEnter])

  const enter = useCallback((id: string) => {
    const entry = fixture.entries[id]
    if (!entry?.children?.length
      || !fixture.entries[scopeId]?.children?.includes(id)) return
    navigate([...path, id], id)
  }, [fixture, navigate, path, scopeId])

  const goToDepth = useCallback((depth: number) => {
    if (depth >= 0 && depth < path.length - 1) navigate(path.slice(0, depth + 1))
  }, [navigate, path])

  const goUp = useCallback(() => goToDepth(path.length - 2), [goToDepth, path.length])

  const goToScope = useCallback((id: string) => {
    const targetPath = mapEntryPath(fixture, id)
    if (targetPath && fixture.entries[id]?.children?.length) navigate(targetPath, undefined, false)
  }, [fixture, navigate])

  const onMove: OnMove = useCallback((_event, viewport) => {
    if (!active) return
    setZoom(viewport.zoom)
    if (!busy.current) cameras.current.set(viewKey, viewport)
  }, [active, viewKey])

  return { belowTop, upButtonOverBoard, path, scopeId, phase, zoom, enter, goUp, goToDepth, goToScope, fitLevel, onMove,
    isTransitioning: phase !== 'idle' || !cameraTarget || placedTarget !== cameraTarget }
}
